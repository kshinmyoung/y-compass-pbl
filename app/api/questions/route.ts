import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/questions?sessionId=xxx
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  try {
    const isAdmin = session.user.role === 'admin'

    const questions = await prisma.question.findMany({
      where: {
        sessionId,
        // Students can only see public questions or their own private questions
        ...(!isAdmin
          ? {
              OR: [
                { visibility: 'public' },
                { userId: session.user.id },
              ],
            }
          : {}),
      },
      include: {
        user: { select: { id: true, name: true, studentId: true } },
        answer: {
          include: {
            user: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(questions)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/questions - 질문 작성
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const { sessionId, title, body: questionBody, visibility } = body

    if (!sessionId || !title?.trim() || !questionBody?.trim()) {
      return NextResponse.json({ error: '필수 항목을 입력해주세요.' }, { status: 400 })
    }

    const question = await prisma.question.create({
      data: {
        sessionId,
        userId: session.user.id,
        title: title.trim(),
        body: questionBody.trim(),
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
