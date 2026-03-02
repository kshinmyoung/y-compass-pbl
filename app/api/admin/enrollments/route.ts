import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/admin/enrollments?sessionId=xxx — 세션별 수강 학생 목록
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'instructor'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  // instructor는 자기 세션만
  if (session.user.role === 'instructor') {
    const s = await prisma.session.findUnique({ where: { id: sessionId } })
    if (s?.createdBy !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const enrollments = await prisma.sessionEnrollment.findMany({
    where: { sessionId },
    include: { user: { select: { id: true, studentId: true, name: true, role: true, isActive: true } } },
    orderBy: { createdAt: 'asc' },
  })

  // 전체 학생 목록도 함께 반환 (배정 가능 목록 UI용)
  const allStudents = await prisma.user.findMany({
    where: { role: 'student', isActive: true },
    select: { id: true, studentId: true, name: true },
    orderBy: { studentId: 'asc' },
  })

  return NextResponse.json({
    enrolled: enrollments.map((e) => e.user),
    allStudents,
  })
}

// POST /api/admin/enrollments — 수강 등록
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'instructor'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { sessionId, userId } = await request.json()
  if (!sessionId || !userId) return NextResponse.json({ error: 'sessionId, userId required' }, { status: 400 })

  if (session.user.role === 'instructor') {
    const s = await prisma.session.findUnique({ where: { id: sessionId } })
    if (s?.createdBy !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const enrollment = await prisma.sessionEnrollment.upsert({
      where: { sessionId_userId: { sessionId, userId } },
      update: {},
      create: { sessionId, userId },
    })
    return NextResponse.json(enrollment, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// DELETE /api/admin/enrollments?sessionId=xxx&userId=xxx — 수강 취소
export async function DELETE(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'instructor'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  const userId = searchParams.get('userId')
  if (!sessionId || !userId) return NextResponse.json({ error: 'sessionId, userId required' }, { status: 400 })

  if (session.user.role === 'instructor') {
    const s = await prisma.session.findUnique({ where: { id: sessionId } })
    if (s?.createdBy !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    await prisma.sessionEnrollment.delete({
      where: { sessionId_userId: { sessionId, userId } },
    })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
}
