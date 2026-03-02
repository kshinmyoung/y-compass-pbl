'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useSessionContext, PblSession as Session } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  CalendarDays, Plus, Trash2, Edit2, Check, X, Clock, Loader2,
  Users, UserPlus, UserMinus, ChevronDown, ChevronUp, GraduationCap,
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Student { id: string; studentId: string; name: string }
interface EnrollmentData { enrolled: Student[]; allStudents: Student[] }

export default function SessionsPage() {
  const { data: authSession } = useSession()
  const { selectedSessionId, setSelectedSessionId, sessions, setSessions } = useSessionContext()
  const isAdmin = authSession?.user?.role === 'admin'
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [enrollOpenId, setEnrollOpenId] = useState<string | null>(null)
  const [enrollData, setEnrollData] = useState<Record<string, EnrollmentData>>({})
  const [enrollLoading, setEnrollLoading] = useState<string | null>(null)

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

  useEffect(() => { fetchSessions() }, [])

  const fetchEnrollment = async (sessionId: string) => {
    setEnrollLoading(sessionId)
    try {
      const res = await fetch(`/api/admin/enrollments?sessionId=${sessionId}`)
      const data = await res.json()
      setEnrollData((prev) => ({ ...prev, [sessionId]: data }))
    } finally {
      setEnrollLoading(null)
    }
  }

  const toggleEnroll = async (sessionId: string) => {
    if (enrollOpenId === sessionId) {
      setEnrollOpenId(null)
    } else {
      setEnrollOpenId(sessionId)
      if (!enrollData[sessionId]) await fetchEnrollment(sessionId)
    }
  }

  const handleEnroll = async (sessionId: string, userId: string) => {
    await fetch('/api/admin/enrollments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, userId }),
    })
    await fetchEnrollment(sessionId)
  }

  const handleUnenroll = async (sessionId: string, userId: string) => {
    await fetch(`/api/admin/enrollments?sessionId=${sessionId}&userId=${userId}`, { method: 'DELETE' })
    await fetchEnrollment(sessionId)
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTitle.trim()) { setError('세션 제목을 입력해주세요.'); return }
    setSubmitting(true); setError('')
    try {
      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle.trim(), description: newDesc.trim() }),
      })
      const data = await res.json()
      if (res.ok) {
        setSessions([data, ...sessions])
        setNewTitle(''); setNewDesc(''); setShowForm(false)
        setSelectedSessionId(data.id)
      } else {
        setError(data.error || '생성 실패')
      }
    } finally { setSubmitting(false) }
  }

  const handleEdit = async (id: string) => {
    const res = await fetch(`/api/sessions/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: editTitle.trim(), description: editDesc.trim() }),
    })
    const data = await res.json()
    if (res.ok) { setSessions(sessions.map((s) => s.id === id ? { ...s, ...data } : s)); setEditingId(null) }
  }

  const handleDelete = async (session: Session) => {
    if (!confirm(`"${session.title}" 세션을 삭제하시겠습니까?\n모든 PBL, KWL, 질문 데이터도 삭제됩니다.`)) return
    const res = await fetch(`/api/sessions/${session.id}`, { method: 'DELETE' })
    if (res.ok) {
      const updated = sessions.filter((s) => s.id !== session.id)
      setSessions(updated)
      if (selectedSessionId === session.id) setSelectedSessionId(updated[0]?.id ?? null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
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
              <Plus className="h-4 w-4 text-primary" />새 세션 생성
            </h3>
            {error && <div className="mb-3 rounded-lg bg-danger/10 p-3 text-sm text-danger">{error}</div>}
            <form onSubmit={handleCreate} className="space-y-3">
              <input
                type="text" placeholder="세션 제목 (예: 2026-1학기 PBL 1차)"
                value={newTitle} onChange={(e) => setNewTitle(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                required
              />
              <input
                type="text" placeholder="세션 설명 (선택사항)"
                value={newDesc} onChange={(e) => setNewDesc(e.target.value)}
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
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />)}</div>
      ) : sessions.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <CalendarDays className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>생성된 세션이 없습니다.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => {
            const ed = enrollData[session.id]
            const enrolledCount = ed?.enrolled?.length ?? 0
            const isEnrollOpen = enrollOpenId === session.id

            return (
              <Card key={session.id}
                className={`overflow-hidden transition-all ${selectedSessionId === session.id ? 'border-primary/50 bg-primary/5' : ''}`}>
                <CardContent className="p-5">
                  {editingId === session.id ? (
                    <div className="space-y-3">
                      <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                      <input type="text" value={editDesc} onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="설명 (선택)"
                        className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setEditingId(null)}><X className="h-3.5 w-3.5" /></Button>
                        <Button size="sm" onClick={() => handleEdit(session.id)} className="gap-1.5">
                          <Check className="h-3.5 w-3.5" />저장
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{session.title}</h3>
                            {selectedSessionId === session.id && <Badge variant="default" className="text-xs">선택됨</Badge>}
                          </div>
                          {session.description && <p className="text-sm text-muted-foreground mb-1">{session.description}</p>}
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatDate(session.createdAt)}</span>
                            {session.creator && (
                              <span className="flex items-center gap-1">
                                <GraduationCap className="h-3 w-3" />{session.creator.name}
                              </span>
                            )}
                            {isAdmin && (
                              <span className="flex items-center gap-1 text-primary font-medium">
                                <Users className="h-3 w-3" />수강생 {enrolledCount}명
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 ml-4">
                          <button onClick={() => setSelectedSessionId(session.id)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${selectedSessionId === session.id ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:bg-muted/80'}`}>
                            {selectedSessionId === session.id ? '선택됨' : '선택'}
                          </button>
                          {isAdmin && (
                            <button onClick={() => toggleEnroll(session.id)}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-blue-500 hover:bg-blue-50 transition-colors"
                              title="수강생 관리">
                              <Users className="h-4 w-4" />
                            </button>
                          )}
                          <button onClick={() => { setEditingId(session.id); setEditTitle(session.title); setEditDesc(session.description || '') }}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button onClick={() => handleDelete(session)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      {/* 수강생 관리 패널 (admin only) */}
                      {isAdmin && isEnrollOpen && (
                        <div className="mt-4 pt-4 border-t border-border">
                          {enrollLoading === session.id ? (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Loader2 className="h-4 w-4 animate-spin" />불러오는 중...
                            </div>
                          ) : ed ? (
                            <div className="space-y-3">
                              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                                <Users className="h-4 w-4 text-primary" />
                                수강생 관리
                                <Badge variant="secondary" className="text-xs">{enrolledCount}명 등록</Badge>
                              </p>

                              {/* 미등록 학생 → 추가 가능 */}
                              {ed.allStudents.filter((s) => !ed.enrolled.find((e) => e.id === s.id)).length > 0 && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-2">미등록 학생 추가</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {ed.allStudents
                                      .filter((s) => !ed.enrolled.find((e) => e.id === s.id))
                                      .map((s) => (
                                        <button key={s.id}
                                          onClick={() => handleEnroll(session.id, s.id)}
                                          className="flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-xs hover:bg-primary/10 hover:text-primary transition-colors">
                                          <UserPlus className="h-3 w-3" />{s.name} ({s.studentId})
                                        </button>
                                      ))}
                                  </div>
                                </div>
                              )}

                              {/* 등록된 학생 목록 */}
                              {enrolledCount > 0 && (
                                <div>
                                  <p className="text-xs text-muted-foreground mb-2">등록된 학생</p>
                                  <div className="flex flex-wrap gap-1.5">
                                    {ed.enrolled.map((s) => (
                                      <div key={s.id}
                                        className="flex items-center gap-1.5 rounded-lg bg-primary/10 px-2.5 py-1 text-xs text-primary">
                                        <span>{s.name} ({s.studentId})</span>
                                        <button onClick={() => handleUnenroll(session.id, s.id)}
                                          className="hover:text-danger transition-colors">
                                          <X className="h-3 w-3" />
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {enrolledCount === 0 && (
                                <p className="text-xs text-muted-foreground">등록된 학생이 없습니다.</p>
                              )}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
