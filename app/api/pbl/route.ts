import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/pbl?sessionId=xxx - PBL 차트 조회
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  const userId = searchParams.get('userId') // admin only

  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  try {
    if (session.user.role === 'admin') {
      // Admin: get all PBL charts for the session
      const charts = await prisma.pblChart.findMany({
        where: {
          sessionId,
          ...(userId ? { userId } : {}),
        },
        include: {
          user: { select: { id: true, name: true, studentId: true } },
        },
        orderBy: { updatedAt: 'desc' },
      })
      return NextResponse.json(charts)
    } else {
      // Student: get own chart
      const chart = await prisma.pblChart.findUnique({
        where: { sessionId_userId: { sessionId, userId: session.user.id } },
      })
      return NextResponse.json(chart)
    }
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/pbl - PBL 차트 생성/업데이트 (upsert)
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { sessionId, hypotheses, facts, learningIssues, actionPlan } = body

    if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

    const userId = session.user.id

    const chart = await prisma.pblChart.upsert({
      where: { sessionId_userId: { sessionId, userId } },
      update: {
        hypotheses: hypotheses ?? '',
        facts: facts ?? '',
        learningIssues: learningIssues ?? '',
        actionPlan: actionPlan ?? '',
      },
      create: {
        sessionId,
        userId,
        hypotheses: hypotheses ?? '',
        facts: facts ?? '',
        learningIssues: learningIssues ?? '',
        actionPlan: actionPlan ?? '',
      },
    })

    return NextResponse.json(chart)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/pbl?sessionId=xxx - 본인 PBL 삭제
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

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
