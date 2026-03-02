'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useSessionContext } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
  MessageSquare, Plus, Send, Trash2, Lock, Globe, Clock,
  Compass, ChevronDown, ChevronUp, MessageCircle, X, Loader2
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface Answer {
  id: string
  body: string
  createdAt: string
  updatedAt: string
  user?: { name: string }
}

interface Question {
  id: string
  sessionId: string
  userId: string
  title: string
  body: string
  visibility: string
  createdAt: string
  updatedAt: string
  user?: { id: string; name: string; studentId: string }
  answer?: Answer | null
}

export default function QuestionsPage() {
  const { data: authSession } = useSession()
  const { selectedSessionId, selectedSession } = useSessionContext()
  const isAdmin = authSession?.user?.role === 'admin'

  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(false)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)

  // New question form
  const [newTitle, setNewTitle] = useState('')
  const [newBody, setNewBody] = useState('')
  const [newVisibility, setNewVisibility] = useState<'public' | 'private'>('public')
  const [submitting, setSubmitting] = useState(false)

  // Admin answer
  const [answerBody, setAnswerBody] = useState('')
  const [answeringId, setAnsweringId] = useState<string | null>(null)

  const fetchQuestions = async () => {
    if (!selectedSessionId) return
    setLoading(true)
    try {
      const res = await fetch(`/api/questions?sessionId=${selectedSessionId}`)
      const data = await res.json()
      setQuestions(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchQuestions()
  }, [selectedSessionId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSessionId || !newTitle.trim() || !newBody.trim()) return
    setSubmitting(true)
    try {
      const res = await fetch('/api/questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: selectedSessionId,
          title: newTitle.trim(),
          body: newBody.trim(),
          visibility: newVisibility,
        }),
      })
      const data = await res.json()
      if (data.id) {
        setQuestions([data, ...questions])
        setNewTitle('')
        setNewBody('')
        setNewVisibility('public')
        setShowForm(false)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('질문을 삭제하시겠습니까?')) return
    await fetch(`/api/questions/${id}`, { method: 'DELETE' })
    setQuestions(questions.filter((q) => q.id !== id))
  }

  const handleAnswer = async (questionId: string) => {
    if (!answerBody.trim()) return
    const res = await fetch(`/api/questions/${questionId}/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: answerBody.trim() }),
    })
    const data = await res.json()
    if (data.id) {
      setQuestions(questions.map((q) =>
        q.id === questionId
          ? { ...q, answer: data }
          : q
      ))
      setAnswerBody('')
      setAnsweringId(null)
    }
  }

  if (!selectedSessionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Compass className="mb-4 h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">세션을 선택하세요</h2>
      </div>
    )
  }

  const answered = questions.filter((q) => q.answer).length
  const unanswered = questions.filter((q) => !q.answer).length

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <MessageSquare className="h-6 w-6 text-primary" />
            질문 게시판
          </h1>
          <p className="text-muted-foreground mt-1">세션: {selectedSession?.title}</p>
        </div>
        {!isAdmin && (
          <Button onClick={() => setShowForm(!showForm)} className="gap-2">
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? '취소' : '질문하기'}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{questions.length}</span>개 전체
        </div>
        <div className="flex items-center gap-1.5 text-sm">
          <Badge variant="success" className="gap-1 text-xs">
            <MessageCircle className="h-3 w-3" />
            답변 {answered}
          </Badge>
          <Badge variant="warning" className="gap-1 text-xs">
            미답변 {unanswered}
          </Badge>
        </div>
      </div>

      {/* New Question Form */}
      {showForm && !isAdmin && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-5">
            <h3 className="mb-4 font-semibold text-foreground flex items-center gap-2">
              <Plus className="h-4 w-4 text-primary" />
              새 질문 작성
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="질문 제목"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                required
              />
              <Textarea
                placeholder="질문 내용을 상세히 작성해주세요..."
                value={newBody}
                onChange={(e) => setNewBody(e.target.value)}
                className="min-h-[120px]"
                required
              />
              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {[
                    { val: 'public' as const, label: '공개', icon: <Globe className="h-3.5 w-3.5" /> },
                    { val: 'private' as const, label: '비공개', icon: <Lock className="h-3.5 w-3.5" /> },
                  ].map((opt) => (
                    <button
                      key={opt.val}
                      type="button"
                      onClick={() => setNewVisibility(opt.val)}
                      className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        newVisibility === opt.val
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {opt.icon}
                      {opt.label}
                    </button>
                  ))}
                </div>
                <Button type="submit" disabled={submitting} size="sm" className="gap-2">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  제출
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Questions List */}
      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted" />)}</div>
      ) : questions.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-muted-foreground">
            <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p>아직 질문이 없습니다.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {questions.map((q) => {
            const isOwner = q.userId === authSession?.user?.id
            const canView = isAdmin || q.visibility === 'public' || isOwner

            return (
              <Card key={q.id} className={`overflow-hidden transition-all ${q.answer ? 'border-green-200' : ''}`}>
                {/* Question Header */}
                <div
                  className="flex items-start justify-between px-5 py-4 cursor-pointer hover:bg-muted/20 transition-colors"
                  onClick={() => setExpandedId(expandedId === q.id ? null : q.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <Badge variant={q.answer ? 'success' : 'warning'} className="text-xs gap-1 shrink-0">
                        {q.answer ? (
                          <><MessageCircle className="h-3 w-3" />답변완료</>
                        ) : (
                          <>미답변</>
                        )}
                      </Badge>
                      <Badge
                        variant={q.visibility === 'private' ? 'secondary' : 'outline'}
                        className="text-xs gap-1 shrink-0"
                      >
                        {q.visibility === 'private' ? (
                          <><Lock className="h-3 w-3" />비공개</>
                        ) : (
                          <><Globe className="h-3 w-3" />공개</>
                        )}
                      </Badge>
                    </div>
                    <h3 className="font-semibold text-foreground line-clamp-1">{q.title}</h3>
                    <div className="flex items-center gap-3 mt-1">
                      {isAdmin && q.user && (
                        <span className="text-xs text-muted-foreground">{q.user.name} ({q.user.studentId})</span>
                      )}
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {formatDate(q.createdAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    {(isOwner || isAdmin) && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDelete(q.id) }}
                        className="text-muted-foreground hover:text-danger transition-colors p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                    {expandedId === q.id ? (
                      <ChevronUp className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {/* Expanded Content */}
                {expandedId === q.id && (
                  <div className="border-t border-border px-5 py-4 space-y-4">
                    {/* Question Body */}
                    <div className="rounded-xl bg-muted/50 p-4">
                      <p className="text-sm text-foreground whitespace-pre-wrap">{q.body}</p>
                    </div>

                    {/* Answer */}
                    {q.answer && (
                      <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <MessageCircle className="h-4 w-4 text-green-600" />
                          <span className="text-sm font-semibold text-green-700">
                            관리자 답변 {q.answer.user?.name ? `(${q.answer.user.name})` : ''}
                          </span>
                          <span className="text-xs text-green-600 ml-auto">{formatDate(q.answer.createdAt)}</span>
                        </div>
                        <p className="text-sm text-green-800 whitespace-pre-wrap">{q.answer.body}</p>
                      </div>
                    )}

                    {/* Admin Answer Form */}
                    {isAdmin && (
                      <div className="space-y-3">
                        {answeringId === q.id ? (
                          <>
                            <Textarea
                              placeholder="답변을 작성해주세요..."
                              value={answerBody}
                              onChange={(e) => setAnswerBody(e.target.value)}
                              className="min-h-[100px]"
                              autoFocus
                            />
                            <div className="flex gap-2 justify-end">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => { setAnsweringId(null); setAnswerBody('') }}
                              >
                                취소
                              </Button>
                              <Button
                                size="sm"
                                onClick={() => handleAnswer(q.id)}
                                disabled={!answerBody.trim()}
                                className="gap-2"
                              >
                                <Send className="h-3.5 w-3.5" />
                                답변 등록
                              </Button>
                            </div>
                          </>
                        ) : (
                          <Button
                            variant={q.answer ? 'outline' : 'default'}
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              setAnsweringId(q.id)
                              setAnswerBody(q.answer?.body || '')
                            }}
                            className="gap-2"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            {q.answer ? '답변 수정' : '답변하기'}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
