'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useSessionContext } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem } from '@/components/ui/select'
import {
  BookOpen, Save, Trash2, Clock, Search, RefreshCw, Compass, ChevronDown, ChevronUp
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface PblChart {
  id: string
  sessionId: string
  userId: string
  hypotheses: string
  facts: string
  learningIssues: string
  actionPlan: string
  createdAt: string
  updatedAt: string
  user?: { id: string; name: string; studentId: string }
}

export default function PblPage() {
  const { data: authSession } = useSession()
  const { selectedSessionId, selectedSession } = useSessionContext()
  const isAdmin = authSession?.user?.role === 'admin'

  // Student state
  const [chart, setChart] = useState<PblChart | null>(null)
  const [form, setForm] = useState({ hypotheses: '', facts: '', learningIssues: '', actionPlan: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loading, setLoading] = useState(false)

  // Admin state
  const [allCharts, setAllCharts] = useState<PblChart[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedSessionId) return
    setLoading(true)

    if (isAdmin) {
      fetch(`/api/pbl?sessionId=${selectedSessionId}`)
        .then((r) => r.json())
        .then((data) => {
          setAllCharts(Array.isArray(data) ? data : [])
        })
        .finally(() => setLoading(false))
    } else {
      fetch(`/api/pbl?sessionId=${selectedSessionId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data && data.id) {
            setChart(data)
            setForm({
              hypotheses: data.hypotheses || '',
              facts: data.facts || '',
              learningIssues: data.learningIssues || '',
              actionPlan: data.actionPlan || '',
            })
          } else {
            setChart(null)
            setForm({ hypotheses: '', facts: '', learningIssues: '', actionPlan: '' })
          }
        })
        .finally(() => setLoading(false))
    }
  }, [selectedSessionId, isAdmin])

  const handleSave = async () => {
    if (!selectedSessionId) return
    setSaving(true)
    try {
      const res = await fetch('/api/pbl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: selectedSessionId, ...form }),
      })
      const data = await res.json()
      if (data.id) {
        setChart(data)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedSessionId || !chart) return
    if (!confirm('PBL 차트를 삭제하시겠습니까?')) return
    setDeleting(true)
    try {
      await fetch(`/api/pbl?sessionId=${selectedSessionId}`, { method: 'DELETE' })
      setChart(null)
      setForm({ hypotheses: '', facts: '', learningIssues: '', actionPlan: '' })
    } finally {
      setDeleting(false)
    }
  }

  const filteredCharts = allCharts.filter((c) => {
    if (!searchTerm) return true
    return (
      c.user?.name.includes(searchTerm) ||
      c.user?.studentId.includes(searchTerm)
    )
  })

  if (!selectedSessionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Compass className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">세션을 선택하세요</h2>
        <p className="text-muted-foreground mt-1">상단에서 세션을 선택해주세요.</p>
      </div>
    )
  }

  // ── ADMIN VIEW ──
  if (isAdmin) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-primary" />
              PBL 차트 전체 열람
            </h1>
            <p className="text-muted-foreground mt-1">세션: {selectedSession?.title}</p>
          </div>
          <Badge variant="secondary" className="text-sm px-3 py-1.5">
            {filteredCharts.length}명 제출
          </Badge>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="이름 또는 학번으로 검색..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        ) : filteredCharts.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              이 세션에서 제출된 PBL 차트가 없습니다.
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredCharts.map((c) => (
              <Card key={c.id} className="overflow-hidden">
                <div
                  className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedId(expandedId === c.id ? null : c.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                      {c.user?.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{c.user?.name}</p>
                      <p className="text-xs text-muted-foreground">{c.user?.studentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDate(c.updatedAt)}
                    </span>
                    {expandedId === c.id ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>
                {expandedId === c.id && (
                  <div className="border-t border-border px-5 py-4 grid grid-cols-2 gap-4">
                    {[
                      { label: '가설 (Hypotheses)', value: c.hypotheses },
                      { label: '이미 알고 있는 것 (Facts)', value: c.facts },
                      { label: '학습 과제 (Learning Issues)', value: c.learningIssues },
                      { label: '실천 계획 (Action Plan)', value: c.actionPlan },
                    ].map((field) => (
                      <div key={field.label}>
                        <p className="text-xs font-semibold text-primary mb-1">{field.label}</p>
                        <p className="text-sm text-foreground bg-muted/50 rounded-lg p-3 min-h-[60px] whitespace-pre-wrap">
                          {field.value || <span className="text-muted-foreground italic">미입력</span>}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    )
  }

  // ── STUDENT VIEW ──
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            PBL 차트
          </h1>
          <p className="text-muted-foreground mt-1">세션: {selectedSession?.title}</p>
        </div>
        {chart && (
          <Badge variant="success" className="gap-1">
            <Save className="h-3 w-3" />
            저장됨 · {formatDate(chart.updatedAt)}
          </Badge>
        )}
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-24 animate-pulse rounded-lg bg-muted" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Hypotheses */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">
                    1. 가설 <span className="text-primary">(Hypotheses)</span>
                  </label>
                  <span className="text-xs text-muted-foreground">문제에 대한 초기 가설</span>
                </div>
                <Textarea
                  placeholder="이 문제에 대해 어떤 가설을 세우셨나요?"
                  value={form.hypotheses}
                  onChange={(e) => setForm({ ...form, hypotheses: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              {/* Facts */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">
                    2. 이미 알고 있는 것 <span className="text-primary">(Facts)</span>
                  </label>
                  <span className="text-xs text-muted-foreground">현재 알고 있는 사실</span>
                </div>
                <Textarea
                  placeholder="이 주제에 대해 이미 알고 있는 사실은 무엇인가요?"
                  value={form.facts}
                  onChange={(e) => setForm({ ...form, facts: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              {/* Learning Issues */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">
                    3. 학습 과제 <span className="text-primary">(Learning Issues)</span>
                  </label>
                  <span className="text-xs text-muted-foreground">더 알아야 할 것</span>
                </div>
                <Textarea
                  placeholder="더 배워야 할 것, 조사해야 할 것은 무엇인가요?"
                  value={form.learningIssues}
                  onChange={(e) => setForm({ ...form, learningIssues: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              {/* Action Plan */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-foreground">
                    4. 실천 계획 <span className="text-primary">(Action Plan)</span>
                  </label>
                  <span className="text-xs text-muted-foreground">실행 계획</span>
                </div>
                <Textarea
                  placeholder="이 문제를 해결하기 위한 구체적인 계획은 무엇인가요?"
                  value={form.actionPlan}
                  onChange={(e) => setForm({ ...form, actionPlan: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div>
                  {chart && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleDelete}
                      disabled={deleting}
                      className="text-danger hover:text-danger hover:bg-danger/10"
                    >
                      <Trash2 className="mr-1.5 h-4 w-4" />
                      {deleting ? '삭제 중...' : '삭제'}
                    </Button>
                  )}
                </div>
                <Button onClick={handleSave} disabled={saving} className="gap-2">
                  {saving ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : saved ? (
                    <>✓ 저장됨</>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      저장하기
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
