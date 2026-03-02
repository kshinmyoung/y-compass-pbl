import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// 세션 접근 권한 체크 헬퍼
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

// GET /api/pbl?sessionId=xxx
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
      const chart = await prisma.pblChart.findUnique({
        where: { sessionId_userId: { sessionId, userId } },
      })
      return NextResponse.json(chart)
    } else {
      // admin & instructor: 해당 세션 전체
      const charts = await prisma.pblChart.findMany({
        where: { sessionId },
        include: { user: { select: { id: true, name: true, studentId: true } } },
        orderBy: { updatedAt: 'desc' },
      })
      return NextResponse.json(charts)
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/pbl — student만 작성 가능
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (session.user.role !== 'student') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { sessionId, hypotheses, facts, learningIssues, actionPlan } = await request.json()
    if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

    const userId = session.user.id
    const enroll = await prisma.sessionEnrollment.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    })
    if (!enroll) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 })

    const chart = await prisma.pblChart.upsert({
      where: { sessionId_userId: { sessionId, userId } },
      update: { hypotheses: hypotheses ?? '', facts: facts ?? '', learningIssues: learningIssues ?? '', actionPlan: actionPlan ?? '' },
      create: { sessionId, userId, hypotheses: hypotheses ?? '', facts: facts ?? '', learningIssues: learningIssues ?? '', actionPlan: actionPlan ?? '' },
    })
    return NextResponse.json(chart)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/pbl?sessionId=xxx — student 본인만
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'student') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  try {
    await prisma.pblChart.delete({
      where: { sessionId_userId: { sessionId, userId: session.user.id } },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
