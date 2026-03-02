'use client'

import { useEffect, useState, useCallback } from 'react'
import { useSessionContext } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  BarChart3, Users, BookOpen, Brain, MessageSquare, AlertCircle,
  CheckCircle, XCircle, Download, Search, TrendingUp, Clock, RefreshCw,
  Compass, Activity
} from 'lucide-react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, BarChart, Bar, Cell
} from 'recharts'
import { formatDate, timeAgo } from '@/lib/utils'

interface KPIs {
  totalActiveStudents: number
  pblSubmitted: number
  pblNotSubmitted: number
  kwlSubmitted: number
  kwlNotSubmitted: number
  totalQuestions: number
  publicQuestions: number
  privateQuestions: number
  unansweredQuestions: number
  recentActivity: {
    pbl: number
    kwl: number
    questions: number
  }
}

interface DailyActivity {
  date: string
  pbl: number
  kwl: number
  questions: number
}

interface StudentRow {
  id: string
  name: string
  studentId: string
  hasPbl: boolean
  hasKwl: boolean
  questionCount: number
  lastActivity: string | null
}

interface AnalyticsData {
  kpis: KPIs
  dailyActivity: DailyActivity[]
  studentMatrix: StudentRow[]
}

export default function AnalyticsPage() {
  const { selectedSessionId, selectedSession } = useSessionContext()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchData = useCallback(async () => {
    if (!selectedSessionId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/admin/analytics?sessionId=${selectedSessionId}`)
      const json = await res.json()
      if (res.ok) setData(json)
    } finally {
      setLoading(false)
    }
  }, [selectedSessionId])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleExportCSV = () => {
    if (!data) return
    const header = ['학번', '이름', 'PBL', 'KWL', '질문수', '마지막활동']
    const rows = filteredStudents.map((s) => [
      s.studentId,
      s.name,
      s.hasPbl ? 'O' : 'X',
      s.hasKwl ? 'O' : 'X',
      s.questionCount,
      s.lastActivity ? formatDate(s.lastActivity) : '-',
    ])
    const csv = [header, ...rows].map((r) => r.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `analytics_${selectedSession?.title || 'session'}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const filteredStudents = (data?.studentMatrix || []).filter((s) => {
    if (!searchTerm) return true
    return s.name.includes(searchTerm) || s.studentId.includes(searchTerm)
  })

  if (!selectedSessionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Compass className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">세션을 선택하세요</h2>
        <p className="text-muted-foreground mt-1">상단에서 분석할 세션을 선택해주세요.</p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            학습 분석 대시보드
          </h1>
          <p className="text-muted-foreground mt-1">세션: {selectedSession?.title}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading} className="gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV} disabled={!data} className="gap-2">
            <Download className="h-4 w-4" />
            CSV
          </Button>
        </div>
      </div>

      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : data ? (
        <>
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <KpiCard
              icon={<Users className="h-5 w-5 text-blue-600" />}
              label="활성 학생"
              value={data.kpis.totalActiveStudents}
              sub="명"
              color="bg-blue-50 border-blue-100"
            />
            <KpiCard
              icon={<BookOpen className="h-5 w-5 text-indigo-600" />}
              label="PBL 제출"
              value={data.kpis.pblSubmitted}
              sub={`/ ${data.kpis.totalActiveStudents}`}
              sub2={`미제출 ${data.kpis.pblNotSubmitted}명`}
              color="bg-indigo-50 border-indigo-100"
              percent={data.kpis.totalActiveStudents > 0
                ? Math.round((data.kpis.pblSubmitted / data.kpis.totalActiveStudents) * 100)
                : 0}
            />
            <KpiCard
              icon={<Brain className="h-5 w-5 text-teal-600" />}
              label="KWL 제출"
              value={data.kpis.kwlSubmitted}
              sub={`/ ${data.kpis.totalActiveStudents}`}
              sub2={`미제출 ${data.kpis.kwlNotSubmitted}명`}
              color="bg-teal-50 border-teal-100"
              percent={data.kpis.totalActiveStudents > 0
                ? Math.round((data.kpis.kwlSubmitted / data.kpis.totalActiveStudents) * 100)
                : 0}
            />
            <KpiCard
              icon={<MessageSquare className="h-5 w-5 text-purple-600" />}
              label="전체 질문"
              value={data.kpis.totalQuestions}
              sub="건"
              sub2={`공개 ${data.kpis.publicQuestions} / 비공개 ${data.kpis.privateQuestions}`}
              color="bg-purple-50 border-purple-100"
            />
            <KpiCard
              icon={<AlertCircle className="h-5 w-5 text-orange-600" />}
              label="미답변 질문"
              value={data.kpis.unansweredQuestions}
              sub="건"
              color={data.kpis.unansweredQuestions > 0 ? "bg-orange-50 border-orange-200" : "bg-green-50 border-green-100"}
            />
          </div>

          {/* Charts Row */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Line Chart: 7일 추이 */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  최근 7일 활동 추이
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={data.dailyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} stroke="hsl(var(--muted-foreground))" allowDecimals={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="pbl" name="PBL" stroke="hsl(221 83% 50%)" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="kwl" name="KWL" stroke="hsl(174 70% 40%)" strokeWidth={2} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="questions" name="질문" stroke="hsl(270 70% 60%)" strokeWidth={2} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Bar Chart: 제출 현황 */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-primary" />
                  7일 내 활동 현황
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={[
                    {
                      label: '전체 학생',
                      value: data.kpis.totalActiveStudents,
                      fill: 'hsl(215 25% 70%)'
                    },
                    {
                      label: 'PBL 제출',
                      value: data.kpis.pblSubmitted,
                      fill: 'hsl(221 83% 50%)'
                    },
                    {
                      label: 'KWL 제출',
                      value: data.kpis.kwlSubmitted,
                      fill: 'hsl(174 70% 40%)'
                    },
                    {
                      label: '최근 7일 PBL',
                      value: data.kpis.recentActivity.pbl,
                      fill: 'hsl(221 83% 70%)'
                    },
                    {
                      label: '최근 7일 KWL',
                      value: data.kpis.recentActivity.kwl,
                      fill: 'hsl(174 70% 60%)'
                    },
                    {
                      label: '최근 7일 질문',
                      value: data.kpis.recentActivity.questions,
                      fill: 'hsl(270 70% 60%)'
                    },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 9 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid hsl(var(--border))' }} />
                    <Bar dataKey="value" name="수" radius={[6, 6, 0, 0]}
                      fill="hsl(221 83% 50%)"
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Student Matrix Table */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-primary" />
                  학생별 현황 매트릭스
                </CardTitle>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Badge variant="success" className="text-xs gap-1"><CheckCircle className="h-3 w-3" />O</Badge> = 제출
                    <Badge variant="destructive" className="text-xs gap-1 ml-2"><XCircle className="h-3 w-3" />X</Badge> = 미제출
                  </div>
                </div>
              </div>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="이름 또는 학번으로 검색..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 h-9 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">이름</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">학번</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground">PBL</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground">KWL</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold text-muted-foreground">질문</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">마지막 활동</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-12 text-center text-muted-foreground">
                          학생이 없습니다.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((student) => (
                        <tr key={student.id} className="border-b border-border last:border-0 hover:bg-muted/20">
                          <td className="px-4 py-3 text-sm font-medium text-foreground">{student.name}</td>
                          <td className="px-4 py-3 text-sm font-mono text-muted-foreground">{student.studentId}</td>
                          <td className="px-4 py-3 text-center">
                            {student.hasPbl ? (
                              <CheckCircle className="h-4 w-4 text-green-500 mx-auto" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-400 mx-auto" />
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            {student.hasKwl ? (
                              <CheckCircle className="h-4 w-4 text-green-500 mx-auto" />
                            ) : (
                              <XCircle className="h-4 w-4 text-red-400 mx-auto" />
                            )}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center justify-center min-w-[24px] h-6 rounded-full text-xs font-semibold px-2 ${
                              student.questionCount > 0
                                ? 'bg-purple-100 text-purple-700'
                                : 'bg-muted text-muted-foreground'
                            }`}>
                              {student.questionCount}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground">
                            {student.lastActivity ? (
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {timeAgo(student.lastActivity)}
                              </span>
                            ) : (
                              <span className="text-muted-foreground/50">활동 없음</span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  )
}

function KpiCard({
  icon,
  label,
  value,
  sub,
  sub2,
  color,
  percent,
}: {
  icon: React.ReactNode
  label: string
  value: number
  sub?: string
  sub2?: string
  color: string
  percent?: number
}) {
  return (
    <Card className={`border ${color}`}>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color} border`}>
            {icon}
          </div>
          {percent !== undefined && (
            <span className="text-xs font-semibold text-foreground">{percent}%</span>
          )}
        </div>
        <p className="text-2xl font-bold text-foreground">
          {value}
          {sub && <span className="text-sm font-normal text-muted-foreground ml-1">{sub}</span>}
        </p>
        <p className="text-xs font-medium text-muted-foreground mt-0.5">{label}</p>
        {sub2 && <p className="text-xs text-muted-foreground mt-1">{sub2}</p>}
        {percent !== undefined && (
          <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full rounded-full bg-current opacity-60"
              style={{ width: `${percent}%` }}
            />
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// recharts Cell is imported above
