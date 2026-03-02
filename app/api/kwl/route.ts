import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/kwl?sessionId=xxx
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  const userId = searchParams.get('userId')

  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  try {
    if (session.user.role === 'admin') {
      const reflections = await prisma.reflectionKWL.findMany({
        where: { sessionId, ...(userId ? { userId } : {}) },
        include: {
          user: { select: { id: true, name: true, studentId: true } },
        },
        orderBy: { updatedAt: 'desc' },
      })
      return NextResponse.json(reflections)
    } else {
      const reflection = await prisma.reflectionKWL.findUnique({
        where: { sessionId_userId: { sessionId, userId: session.user.id } },
      })
      return NextResponse.json(reflection)
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/kwl - upsert
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { sessionId, know, wantToKnow, learned } = body

    if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

    const userId = session.user.id

    const reflection = await prisma.reflectionKWL.upsert({
      where: { sessionId_userId: { sessionId, userId } },
      update: {
        know: know ?? '',
        wantToKnow: wantToKnow ?? '',
        learned: learned ?? '',
      },
      create: {
        sessionId,
        userId,
        know: know ?? '',
        wantToKnow: wantToKnow ?? '',
        learned: learned ?? '',
      },
    })

    return NextResponse.json(reflection)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/kwl?sessionId=xxx
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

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
