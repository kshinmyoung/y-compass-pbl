import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/admin/analytics?sessionId=xxx
// admin: 전체 학생 기준, instructor: 수강 등록된 학생만
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || !['admin', 'instructor'].includes(session.user.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')
  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  // instructor: 자기 세션만 조회 가능
  if (session.user.role === 'instructor') {
    const s = await prisma.session.findUnique({ where: { id: sessionId } })
    if (s?.createdBy !== session.user.id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    // 해당 세션 수강 등록된 학생만 집계
    const enrollments = await prisma.sessionEnrollment.findMany({
      where: { sessionId },
      include: { user: { select: { id: true, name: true, studentId: true, isActive: true } } },
    })
    const enrolledStudents = enrollments
      .map((e) => e.user)
      .filter((u) => u.isActive)

    const pblCharts = await prisma.pblChart.findMany({
      where: { sessionId },
      select: { userId: true, updatedAt: true },
    })
    const kwlReflections = await prisma.reflectionKWL.findMany({
      where: { sessionId },
      select: { userId: true, updatedAt: true },
    })
    const questions = await prisma.question.findMany({
      where: { sessionId },
      select: { id: true, userId: true, visibility: true, createdAt: true, answer: { select: { id: true } } },
    })

    const pblUserIds = new Set(pblCharts.map((c) => c.userId))
    const kwlUserIds = new Set(kwlReflections.map((r) => r.userId))

    const totalActiveStudents = enrolledStudents.length
    const pblSubmitted = pblCharts.length
    const kwlSubmitted = kwlReflections.length
    const totalQuestions = questions.length
    const publicQuestions = questions.filter((q) => q.visibility === 'public').length
    const privateQuestions = questions.filter((q) => q.visibility === 'private').length
    const unansweredQuestions = questions.filter((q) => !q.answer).length

    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const recentPbl = pblCharts.filter((c) => new Date(c.updatedAt) >= sevenDaysAgo).length
    const recentKwl = kwlReflections.filter((r) => new Date(r.updatedAt) >= sevenDaysAgo).length
    const recentQuestions = questions.filter((q) => new Date(q.createdAt) >= sevenDaysAgo).length

    const dailyActivity = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      dailyActivity.push({
        date: date.toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }),
        pbl: pblCharts.filter((c) => { const d = new Date(c.updatedAt); return d >= date && d < nextDate }).length,
        kwl: kwlReflections.filter((r) => { const d = new Date(r.updatedAt); return d >= date && d < nextDate }).length,
        questions: questions.filter((q) => { const d = new Date(q.createdAt); return d >= date && d < nextDate }).length,
      })
    }

    const studentMatrix = enrolledStudents.map((student) => {
      const hasPbl = pblUserIds.has(student.id)
      const hasKwl = kwlUserIds.has(student.id)
      const studentQuestions = questions.filter((q) => q.userId === student.id)
      const activities: Date[] = []
      const pblChart = pblCharts.find((c) => c.userId === student.id)
      const kwlReflection = kwlReflections.find((r) => r.userId === student.id)
      if (pblChart) activities.push(new Date(pblChart.updatedAt))
      if (kwlReflection) activities.push(new Date(kwlReflection.updatedAt))
      studentQuestions.forEach((q) => activities.push(new Date(q.createdAt)))

      return {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        hasPbl,
        hasKwl,
        questionCount: studentQuestions.length,
        lastActivity: activities.length > 0
          ? new Date(Math.max(...activities.map((d) => d.getTime())))
          : null,
      }
    })

    return NextResponse.json({
      kpis: {
        totalActiveStudents,
        pblSubmitted,
        pblNotSubmitted: totalActiveStudents - pblSubmitted,
        kwlSubmitted,
        kwlNotSubmitted: totalActiveStudents - kwlSubmitted,
        totalQuestions,
        publicQuestions,
        privateQuestions,
        unansweredQuestions,
        recentActivity: { pbl: recentPbl, kwl: recentKwl, questions: recentQuestions },
      },
      dailyActivity,
      studentMatrix,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
