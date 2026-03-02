import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// DELETE /api/questions/[id]
// admin: 전체, instructor: 자기 세션, student: 본인 질문
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const question = await prisma.question.findUnique({
      where: { id: params.id },
      include: { session: { select: { createdBy: true } } },
    })
    if (!question) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const { role, id: userId } = session.user
    const isAdmin = role === 'admin'
    const isOwner = question.userId === userId
    const isSessionInstructor = role === 'instructor' && question.session.createdBy === userId

    if (!isAdmin && !isOwner && !isSessionInstructor) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await prisma.question.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
