import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// 세션 소유자 확인 헬퍼
async function canModifySession(userId: string, role: string, sessionId: string) {
  if (role === 'admin') return true
  if (role === 'instructor') {
    const s = await prisma.session.findUnique({ where: { id: sessionId } })
    return s?.createdBy === userId
  }
  return false
}

// PATCH /api/sessions/[id] — admin 또는 본인 instructor만
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const allowed = await canModifySession(session.user.id, session.user.role, params.id)
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    const { title, description } = await request.json()
    const updated = await prisma.session.update({
      where: { id: params.id },
      data: { title: title?.trim(), description: description?.trim() || null },
      include: { creator: { select: { name: true, studentId: true } } },
    })
    return NextResponse.json(updated)
  } catch (error) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}

// DELETE /api/sessions/[id] — admin 또는 본인 instructor만
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const allowed = await canModifySession(session.user.id, session.user.role, params.id)
  if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  try {
    await prisma.session.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
