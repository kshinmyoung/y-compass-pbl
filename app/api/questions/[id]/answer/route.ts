import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// POST /api/questions/[id]/answer
// admin: 전체, instructor: 자기 세션 질문만 답변 가능
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'instructor'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { body: answerBody } = await request.json()
    if (!answerBody?.trim()) return NextResponse.json({ error: '답변 내용을 입력해주세요.' }, { status: 400 })

    const question = await prisma.question.findUnique({
      where: { id: params.id },
      include: { session: { select: { createdBy: true } } },
    })
    if (!question) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    // instructor는 자기 세션 질문만 답변 가능
    if (session.user.role === 'instructor' && question.session.createdBy !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const answer = await prisma.answer.upsert({
      where: { questionId: params.id },
      update: { body: answerBody.trim(), userId: session.user.id },
      create: { questionId: params.id, userId: session.user.id, body: answerBody.trim() },
      include: { user: { select: { name: true } } },
    })

    return NextResponse.json(answer)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
