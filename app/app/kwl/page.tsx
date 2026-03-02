'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useSessionContext } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Brain, Save, Trash2, Clock, Search, RefreshCw, Compass, ChevronDown, ChevronUp } from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface KWL {
  id: string
  sessionId: string
  userId: string
  know: string
  wantToKnow: string
  learned: string
  createdAt: string
  updatedAt: string
  user?: { id: string; name: string; studentId: string }
}

export default function KWLPage() {
  const { data: authSession } = useSession()
  const { selectedSessionId, selectedSession } = useSessionContext()
  const isAdmin = authSession?.user?.role === 'admin'

  const [kwl, setKwl] = useState<KWL | null>(null)
  const [form, setForm] = useState({ know: '', wantToKnow: '', learned: '' })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [loading, setLoading] = useState(false)

  // Admin
  const [allKwls, setAllKwls] = useState<KWL[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedSessionId) return
    setLoading(true)

    if (isAdmin) {
      fetch(`/api/kwl?sessionId=${selectedSessionId}`)
        .then((r) => r.json())
        .then((data) => setAllKwls(Array.isArray(data) ? data : []))
        .finally(() => setLoading(false))
    } else {
      fetch(`/api/kwl?sessionId=${selectedSessionId}`)
        .then((r) => r.json())
        .then((data) => {
          if (data && data.id) {
            setKwl(data)
            setForm({ know: data.know || '', wantToKnow: data.wantToKnow || '', learned: data.learned || '' })
          } else {
            setKwl(null)
            setForm({ know: '', wantToKnow: '', learned: '' })
          }
        })
        .finally(() => setLoading(false))
    }
  }, [selectedSessionId, isAdmin])

  const handleSave = async () => {
    if (!selectedSessionId) return
    setSaving(true)
    try {
      const res = await fetch('/api/kwl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: selectedSessionId, ...form }),
      })
      const data = await res.json()
      if (data.id) {
        setKwl(data)
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedSessionId || !kwl) return
    if (!confirm('KWL 성찰일지를 삭제하시겠습니까?')) return
    setDeleting(true)
    try {
      await fetch(`/api/kwl?sessionId=${selectedSessionId}`, { method: 'DELETE' })
      setKwl(null)
      setForm({ know: '', wantToKnow: '', learned: '' })
    } finally {
      setDeleting(false)
    }
  }

  const filteredKwls = allKwls.filter((k) => {
    if (!searchTerm) return true
    return k.user?.name.includes(searchTerm) || k.user?.studentId.includes(searchTerm)
  })

  if (!selectedSessionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Compass className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">세션을 선택하세요</h2>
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
              <Brain className="h-6 w-6 text-primary" />
              KWL 성찰일지 전체 열람
            </h1>
            <p className="text-muted-foreground mt-1">세션: {selectedSession?.title}</p>
          </div>
          <Badge variant="secondary" className="text-sm px-3 py-1.5">
            {filteredKwls.length}명 제출
          </Badge>
        </div>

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
          <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-muted" />)}</div>
        ) : filteredKwls.length === 0 ? (
          <Card><CardContent className="py-12 text-center text-muted-foreground">제출된 KWL이 없습니다.</CardContent></Card>
        ) : (
          <div className="space-y-3">
            {filteredKwls.map((k) => (
              <Card key={k.id} className="overflow-hidden">
                <div
                  className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => setExpandedId(expandedId === k.id ? null : k.id)}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-teal-700 font-semibold text-sm">
                      {k.user?.name[0]}
                    </div>
                    <div>
                      <p className="font-semibold">{k.user?.name}</p>
                      <p className="text-xs text-muted-foreground">{k.user?.studentId}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />{formatDate(k.updatedAt)}
                    </span>
                    {expandedId === k.id ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </div>
                {expandedId === k.id && (
                  <div className="border-t border-border px-5 py-4 grid grid-cols-3 gap-4">
                    {[
                      { label: 'Know (알고 있는 것)', value: k.know },
                      { label: 'Want to Know (알고 싶은 것)', value: k.wantToKnow },
                      { label: 'Learned (배운 것)', value: k.learned },
                    ].map((f) => (
                      <div key={f.label}>
                        <p className="text-xs font-semibold text-primary mb-1">{f.label}</p>
                        <p className="text-sm bg-muted/50 rounded-lg p-3 min-h-[60px] whitespace-pre-wrap">
                          {f.value || <span className="text-muted-foreground italic">미입력</span>}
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
            <Brain className="h-6 w-6 text-primary" />
            KWL 성찰일지
          </h1>
          <p className="text-muted-foreground mt-1">세션: {selectedSession?.title}</p>
        </div>
        {kwl && (
          <Badge variant="success" className="gap-1">
            <Save className="h-3 w-3" />
            저장됨 · {formatDate(kwl.updatedAt)}
          </Badge>
        )}
      </div>

      {/* KWL Guide */}
      <div className="grid grid-cols-3 gap-4 text-center">
        {[
          { letter: 'K', label: 'Know', desc: '이미 알고 있는 것', color: 'bg-blue-50 border-blue-200 text-blue-700' },
          { letter: 'W', label: 'Want to Know', desc: '알고 싶은 것', color: 'bg-teal-50 border-teal-200 text-teal-700' },
          { letter: 'L', label: 'Learned', desc: '배운 것', color: 'bg-purple-50 border-purple-200 text-purple-700' },
        ].map((item) => (
          <div key={item.letter} className={`rounded-xl border p-3 ${item.color}`}>
            <span className="text-2xl font-bold">{item.letter}</span>
            <p className="text-xs font-medium mt-0.5">{item.label}</p>
            <p className="text-xs opacity-70">{item.desc}</p>
          </div>
        ))}
      </div>

      <Card>
        <CardContent className="p-6 space-y-5">
          {loading ? (
            <div className="space-y-4">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-lg bg-muted" />)}</div>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">
                  Know <span className="text-muted-foreground font-normal">— 이미 알고 있는 것</span>
                </label>
                <Textarea
                  placeholder="이 주제에 대해 이미 알고 있는 것은 무엇인가요?"
                  value={form.know}
                  onChange={(e) => setForm({ ...form, know: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">
                  Want to Know <span className="text-muted-foreground font-normal">— 알고 싶은 것</span>
                </label>
                <Textarea
                  placeholder="이 주제에서 더 알고 싶은 것은 무엇인가요?"
                  value={form.wantToKnow}
                  onChange={(e) => setForm({ ...form, wantToKnow: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-foreground">
                  Learned <span className="text-muted-foreground font-normal">— 배운 것</span>
                </label>
                <Textarea
                  placeholder="학습 후 새롭게 배운 것은 무엇인가요?"
                  value={form.learned}
                  onChange={(e) => setForm({ ...form, learned: e.target.value })}
                  className="min-h-[100px] resize-y"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-border">
                <div>
                  {kwl && (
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
                  {saving ? <RefreshCw className="h-4 w-4 animate-spin" /> : saved ? '✓ 저장됨' : <><Save className="h-4 w-4" />저장하기</>}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
