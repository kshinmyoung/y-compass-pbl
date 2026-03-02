import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

async function checkSessionAccess(role: string, userId: string, sessionId: string) {
  if (role === 'admin') return true
  if (role === 'instructor') {
    const s = await prisma.session.findUnique({ where: { id: sessionId } })
    return s?.createdBy === userId
  }
  if (role === 'student') {
    const enroll = await prisma.sessionEnrollment.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    })
    return !!enroll
  }
  return false
}

export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  const { role, id: userId } = session.user
  const hasAccess = await checkSessionAccess(role, userId, sessionId)
  if (!hasAccess) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    if (role === 'student') {
      const kwl = await prisma.reflectionKWL.findUnique({
        where: { sessionId_userId: { sessionId, userId } },
      })
      return NextResponse.json(kwl)
    } else {
      const kwls = await prisma.reflectionKWL.findMany({
        where: { sessionId },
        include: { user: { select: { id: true, name: true, studentId: true } } },
        orderBy: { updatedAt: 'desc' },
      })
      return NextResponse.json(kwls)
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'student') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { sessionId, know, wantToKnow, learned } = await request.json()
    if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

    const userId = session.user.id
    const enroll = await prisma.sessionEnrollment.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    })
    if (!enroll) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 })

    const kwl = await prisma.reflectionKWL.upsert({
      where: { sessionId_userId: { sessionId, userId } },
      update: { know: know ?? '', wantToKnow: wantToKnow ?? '', learned: learned ?? '' },
      create: { sessionId, userId, know: know ?? '', wantToKnow: wantToKnow ?? '', learned: learned ?? '' },
    })
    return NextResponse.json(kwl)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'student') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  try {
    await prisma.reflectionKWL.delete({
      where: { sessionId_userId: { sessionId, userId: session.user.id } },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
