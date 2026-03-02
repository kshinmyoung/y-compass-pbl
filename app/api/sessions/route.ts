import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/sessions
// - admin: 전체 세션
// - instructor: 본인이 만든 세션
// - student: 수강 등록된 세션
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const role = session.user.role
  const userId = session.user.id

  try {
    let sessions

    if (role === 'admin') {
      sessions = await prisma.session.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, title: true, description: true, createdAt: true,
          creator: { select: { name: true, studentId: true } },
        },
      })
    } else if (role === 'instructor') {
      sessions = await prisma.session.findMany({
        where: { createdBy: userId },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, title: true, description: true, createdAt: true,
          creator: { select: { name: true, studentId: true } },
        },
      })
    } else {
      // student: 수강 등록된 세션만
      const enrollments = await prisma.sessionEnrollment.findMany({
        where: { userId },
        include: {
          session: {
            select: {
              id: true, title: true, description: true, createdAt: true,
              creator: { select: { name: true, studentId: true } },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      })
      sessions = enrollments.map((e) => e.session)
    }

    return NextResponse.json(sessions)
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/sessions — admin 또는 instructor만 생성 가능
export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'instructor'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const { title, description } = await request.json()
    if (!title?.trim()) return NextResponse.json({ error: '세션 제목을 입력해주세요.' }, { status: 400 })

    const newSession = await prisma.session.create({
      data: {
        title: title.trim(),
        description: description?.trim() || null,
        createdBy: session.user.id,
      },
      include: { creator: { select: { name: true, studentId: true } } },
    })

    return NextResponse.json(newSession, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
