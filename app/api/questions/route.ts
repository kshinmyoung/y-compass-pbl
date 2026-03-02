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

// GET /api/questions?sessionId=xxx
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
    const questions = await prisma.question.findMany({
      where: {
        sessionId,
        // 비공개 질문 필터: admin·instructor는 전체, student는 본인 것만
        ...(role === 'student'
          ? { OR: [{ visibility: 'public' }, { userId }] }
          : {}),
      },
      include: {
        user: { select: { id: true, name: true, studentId: true } },
        answer: {
          include: { user: { select: { name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(questions)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/questions — student만 작성
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'student') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { sessionId, title, body, visibility } = await request.json()
    if (!sessionId || !title?.trim() || !body?.trim()) {
      return NextResponse.json({ error: '필수 항목을 입력해주세요.' }, { status: 400 })
    }

    const userId = session.user.id
    const enroll = await prisma.sessionEnrollment.findUnique({
      where: { sessionId_userId: { sessionId, userId } },
    })
    if (!enroll) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 })

    const question = await prisma.question.create({
      data: {
        sessionId, userId,
        title: title.trim(),
        body: body.trim(),
        visibility: visibility === 'private' ? 'private' : 'public',
      },
      include: {
        user: { select: { id: true, name: true, studentId: true } },
        answer: true,
      },
    })
    return NextResponse.json(question, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
