import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import { prisma } from '@/lib/prisma'

// GET /api/admin/analytics?sessionId=xxx
export async function GET(request: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const sessionId = searchParams.get('sessionId')

  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId required' }, { status: 400 })
  }

  try {
    // Active students
    const activeStudents = await prisma.user.findMany({
      where: { role: 'student', isActive: true },
      select: { id: true, name: true, studentId: true },
    })

    // PBL charts for session
    const pblCharts = await prisma.pblChart.findMany({
      where: { sessionId },
      select: { userId: true, updatedAt: true },
    })

    // KWL reflections for session
    const kwlReflections = await prisma.reflectionKWL.findMany({
      where: { sessionId },
      select: { userId: true, updatedAt: true },
    })

    // Questions for session
    const questions = await prisma.question.findMany({
      where: { sessionId },
      select: {
        id: true,
        userId: true,
        visibility: true,
        createdAt: true,
        answer: { select: { id: true } },
      },
    })

    const pblUserIds = new Set(pblCharts.map((c) => c.userId))
    const kwlUserIds = new Set(kwlReflections.map((r) => r.userId))

    // KPIs
    const totalActiveStudents = activeStudents.length
    const pblSubmitted = pblCharts.length
    const kwlSubmitted = kwlReflections.length
    const totalQuestions = questions.length
    const publicQuestions = questions.filter((q) => q.visibility === 'public').length
    const privateQuestions = questions.filter((q) => q.visibility === 'private').length
    const unansweredQuestions = questions.filter((q) => !q.answer).length

    // Last 7 days activity
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const recentPbl = pblCharts.filter((c) => new Date(c.updatedAt) >= sevenDaysAgo).length
    const recentKwl = kwlReflections.filter((r) => new Date(r.updatedAt) >= sevenDaysAgo).length
    const recentQuestions = questions.filter((q) => new Date(q.createdAt) >= sevenDaysAgo).length

    // Daily activity for chart (last 7 days)
    const dailyActivity = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)
      date.setHours(0, 0, 0, 0)
      const nextDate = new Date(date)
      nextDate.setDate(nextDate.getDate() + 1)

      const pblCount = pblCharts.filter((c) => {
        const d = new Date(c.updatedAt)
        return d >= date && d < nextDate
      }).length
      const kwlCount = kwlReflections.filter((r) => {
        const d = new Date(r.updatedAt)
        return d >= date && d < nextDate
      }).length
      const questionCount = questions.filter((q) => {
        const d = new Date(q.createdAt)
        return d >= date && d < nextDate
      }).length

      dailyActivity.push({
        date: date.toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }),
        pbl: pblCount,
        kwl: kwlCount,
        questions: questionCount,
      })
    }

    // Student matrix
    const studentMatrix = activeStudents.map((student) => {
      const hasPbl = pblUserIds.has(student.id)
      const hasKwl = kwlUserIds.has(student.id)
      const studentQuestions = questions.filter((q) => q.userId === student.id)

      // Last activity time
      const activities: Date[] = []
      const pblChart = pblCharts.find((c) => c.userId === student.id)
      const kwlReflection = kwlReflections.find((r) => r.userId === student.id)
      if (pblChart) activities.push(new Date(pblChart.updatedAt))
      if (kwlReflection) activities.push(new Date(kwlReflection.updatedAt))
      studentQuestions.forEach((q) => activities.push(new Date(q.createdAt)))

      const lastActivity = activities.length > 0
        ? new Date(Math.max(...activities.map((d) => d.getTime())))
        : null

      return {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        hasPbl,
        hasKwl,
        questionCount: studentQuestions.length,
        lastActivity,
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
        recentActivity: {
          pbl: recentPbl,
          kwl: recentKwl,
          questions: recentQuestions,
        },
      },
      dailyActivity,
      studentMatrix,
    })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
