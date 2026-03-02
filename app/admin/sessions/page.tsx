'use client'

import { useEffect, useState } from 'react'
import { useSessionContext, PblSession as Session } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CalendarDays, Plus, Trash2, Edit2, Check, X, Clock, Loader2, Users
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function SessionsPage() {
  const { selectedSessionId, setSelectedSessionId, sessions, setSessions } = useSessionContext()
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  const [newTitle, setNewTitle] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [editTitle, setEditTitle] = useState('')
  const [editDesc, setEditDesc] = useState('')

  const fetchSessions = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/sessions')
      const data = await res.json()
      if (Array.isArray(data)) setSessions(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSessions()
  }, [])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) {
      setError('세션 제목을 입력해주세요.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim(), description: newDesc.trim() }),
      })
      const data = await res.json()
      if (res.ok) {
        setSessions([data, ...sessions])
        setNewTitle('')
        setNewDesc('')
        setShowForm(false)
        // Auto-select new session
        setSelectedSessionId(data.id)
      } else {
        setError(data.error || '생성 실패')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = async (id: string) => {
    const res = await fetch(`/api/sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle.trim(), description: editDesc.trim() }),
    })
    const data = await res.json()
    if (res.ok) {
      setSessions(sessions.map((s) => s.id === id ? { ...s, ...data } : s))
      setEditingId(null)
    }
  }

  const handleDelete = async (session: Session) => {
    if (!confirm(`"${session.title}" 세션을 삭제하시겠습니까?\n세션에 연결된 모든 PBL, KWL, 질문 데이터도 삭제됩니다.`)) return
    const res = await fetch(`/api/sessions/${session.id}`, { method: 'DELETE' })
    if (res.ok) {
      const updated = sessions.filter((s) => s.id !== session.id)
      setSessions(updated)
      if (selectedSessionId === session.id) {
        setSelectedSessionId(updated[0]?.id ?? null)
      }
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            세션 관리
          </h1>
          <p className="text-muted-foreground mt-1">{sessions.length}개 세션</p>
        </div>
        <Button onClick={() => setShowForm(!showForm)} size="sm" className="gap-2">
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? '취소' : '세션 생성'}
        </Button>
      </div>

      {/* Create Form */}
      {showForm && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-5">
            <h3 className="mb-4 font-semibold flex items-center gap-2 text-foreground">
              <Plus className="h-4 w-4 text-primary" />
              새 세션 생성
            </h3>
            {error && (
              <div className="mb-3 rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</div>
            )}
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text"
                placeholder="세션 제목 (예: 2024-1학기 PBL 1차)"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                required
              />
              <input
                type="text"
                placeholder="세션 설명 (선택사항)"
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={submitting} size="sm" className="gap-2">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  생성
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Sessions List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />)}
        </div>
      ) : sessions.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <CalendarDays className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>생성된 세션이 없습니다.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <Card
              key={session.id}
              className={`overflow-hidden transition-all ${selectedSessionId === session.id ? 'border-primary/50 bg-primary/5' : ''}`}
            >
              <CardContent className="p-5">
                {editingId === session.id ? (
                  // Edit mode
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <input
                      type="text"
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      placeholder="설명 (선택)"
                      className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => setEditingId(null)}>
                        <X className="h-3.5 w-3.5" />
                      </Button>
                      <Button size="sm" onClick={() => handleEdit(session.id)} className="gap-1.5">
                        <Check className="h-3.5 w-3.5" />
                        저장
                      </Button>
                    </div>
                  </div>
                ) : (
                  // View mode
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-foreground">{session.title}</h3>
                        {selectedSessionId === session.id && (
                          <Badge variant="default" className="text-xs">현재 선택됨</Badge>
                        )}
                      </div>
                      {session.description && (
                        <p className="text-sm text-muted-foreground mb-2">{session.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDate(session.createdAt)}
                        </span>
                        {session.creator && (
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            생성: {session.creator.name}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-4">
                      <button
                        onClick={() => setSelectedSessionId(session.id)}
                        title="이 세션 선택"
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          selectedSessionId === session.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground hover:bg-muted/80'
                        }`}
                      >
                        {selectedSessionId === session.id ? '선택됨' : '선택'}
                      </button>
                      <button
                        onClick={() => {
                          setEditingId(session.id)
                          setEditTitle(session.title)
                          setEditDesc(session.description || '')
                        }}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(session)}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
