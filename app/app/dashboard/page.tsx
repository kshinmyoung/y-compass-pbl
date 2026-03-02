'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useSessionContext } from '@/components/providers/session-context'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { BookOpen, Brain, MessageSquare, CheckCircle, Circle, Clock, Compass, TrendingUp } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import Link from 'next/link'

interface PblChart {
  id: string
  updatedAt: string
  hypotheses: string
  facts: string
  learningIssues: string
  actionPlan: string
}

interface KWL {
  id: string
  updatedAt: string
  know: string
  wantToKnow: string
  learned: string
}

interface Question {
  id: string
  userId: string
  title: string
  visibility: string
  createdAt: string
  answer?: { id: string } | null
}

export default function DashboardPage() {
  const { data: authSession } = useSession()
  const { selectedSessionId, selectedSession } = useSessionContext()
  const [pbl, setPbl] = useState<PblChart | null>(null)
  const [kwl, setKwl] = useState<KWL | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!selectedSessionId) return
    setLoading(true)

    Promise.all([
      fetch(`/api/pbl?sessionId=${selectedSessionId}`).then((r) => r.json()),
      fetch(`/api/kwl?sessionId=${selectedSessionId}`).then((r) => r.json()),
      fetch(`/api/questions?sessionId=${selectedSessionId}`).then((r) => r.json()),
    ])
      .then(([pblData, kwlData, questionsData]) => {
        setPbl(pblData || null)
        setKwl(kwlData || null)
        setQuestions(Array.isArray(questionsData) ? questionsData : [])
      })
      .finally(() => setLoading(false))
  }, [selectedSessionId])


  const StatusBadge = ({ done }: { done: boolean }) =>
    done ? (
      <Badge variant="success" className="gap-1">
        <CheckCircle className="h-3 w-3" />
        작성 완료
      </Badge>
    ) : (
      <Badge variant="outline" className="gap-1 text-muted-foreground">
        <Circle className="h-3 w-3" />
        미작성
      </Badge>
    )

  if (!selectedSessionId) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Compass className="h-8 w-8 text-muted-foreground" />
        </div>
        <h2 className="mb-2 text-xl font-semibold text-foreground">세션을 선택하세요</h2>
        <p className="text-muted-foreground">상단 세션 선택 드롭다운에서 세션을 선택해주세요.</p>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            안녕하세요, {authSession?.user?.name}님 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            {selectedSession ? (
              <span>
                현재 세션: <span className="font-medium text-foreground">{selectedSession.title}</span>
              </span>
            ) : (
              '세션을 선택해주세요'
            )}
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-xl bg-primary/10 px-4 py-2">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">학습 진행 중</span>
        </div>
      </div>

      {/* Quick Status Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatusCard
          title="PBL 차트"
          description="가설 · 사실 · 학습과제 · 실천계획"
          icon={<BookOpen className="h-5 w-5" />}
          done={!!pbl}
          updatedAt={pbl?.updatedAt}
          href="/app/pbl"
          color="blue"
          loading={loading}
        />
        <StatusCard
          title="KWL 성찰일지"
          description="알고 있는 것 · 알고 싶은 것 · 배운 것"
          icon={<Brain className="h-5 w-5" />}
          done={!!kwl}
          updatedAt={kwl?.updatedAt}
          href="/app/kwl"
          color="teal"
          loading={loading}
        />
        <StatusCard
          title="질문 게시판"
          description={`내 질문 ${questions.filter(q => true).length}개`}
          icon={<MessageSquare className="h-5 w-5" />}
          done={questions.length > 0}
          updatedAt={questions[0]?.createdAt}
          href="/app/questions"
          color="purple"
          loading={loading}
          questionCount={questions.length}
        />
      </div>

      {/* Detail Sections */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* PBL Preview */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <BookOpen className="h-4 w-4 text-blue-600" />
                PBL 차트 현황
              </CardTitle>
              <StatusBadge done={!!pbl} />
            </div>
          </CardHeader>
          <CardContent>
            {pbl ? (
              <div className="space-y-2">
                {[
                  { label: '가설', value: pbl.hypotheses },
                  { label: '사실', value: pbl.facts },
                  { label: '학습과제', value: pbl.learningIssues },
                  { label: '실천계획', value: pbl.actionPlan },
                ].map((item) => (
                  <div key={item.label} className="flex gap-2">
                    <span className="w-16 text-xs font-medium text-muted-foreground shrink-0 pt-0.5">
                      {item.label}
                    </span>
                    <span className="text-sm text-foreground line-clamp-2">
                      {item.value || <span className="text-muted-foreground italic">미입력</span>}
                    </span>
                  </div>
                ))}
                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(pbl.updatedAt)} 수정
                </p>
              </div>
            ) : (
              <div className="py-6 text-center">
                <p className="text-sm text-muted-foreground mb-3">아직 PBL 차트를 작성하지 않았습니다.</p>
                <Link
                  href="/app/pbl"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <BookOpen className="h-4 w-4" />
                  작성하러 가기
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* KWL Preview */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Brain className="h-4 w-4 text-teal-600" />
                KWL 성찰 현황
              </CardTitle>
              <StatusBadge done={!!kwl} />
            </div>
          </CardHeader>
          <CardContent>
            {kwl ? (
              <div className="space-y-2">
                {[
                  { label: '알고 있는 것', value: kwl.know },
                  { label: '알고 싶은 것', value: kwl.wantToKnow },
                  { label: '배운 것', value: kwl.learned },
                ].map((item) => (
                  <div key={item.label} className="flex gap-2">
                    <span className="w-20 text-xs font-medium text-muted-foreground shrink-0 pt-0.5">
                      {item.label}
                    </span>
                    <span className="text-sm text-foreground line-clamp-2">
                      {item.value || <span className="text-muted-foreground italic">미입력</span>}
                    </span>
                  </div>
                ))}
                <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(kwl.updatedAt)} 수정
                </p>
              </div>
            ) : (
              <div className="py-6 text-center">
                <p className="text-sm text-muted-foreground mb-3">아직 KWL 성찰일지를 작성하지 않았습니다.</p>
                <Link
                  href="/app/kwl"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Brain className="h-4 w-4" />
                  작성하러 가기
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Questions */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <MessageSquare className="h-4 w-4 text-purple-600" />
              최근 질문
            </CardTitle>
            <Link href="/app/questions" className="text-xs text-primary hover:underline">
              전체 보기 →
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {questions.length > 0 ? (
            <div className="space-y-2">
              {questions.slice(0, 3).map((q) => (
                <div key={q.id} className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                  <span className="text-sm font-medium text-foreground truncate flex-1 mr-2">{q.title}</span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={q.visibility === 'private' ? 'secondary' : 'outline'} className="text-xs">
                      {q.visibility === 'private' ? '비공개' : '공개'}
                    </Badge>
                    <Badge variant={q.answer ? 'success' : 'warning'} className="text-xs">
                      {q.answer ? '답변완료' : '미답변'}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-4 text-center">
              <p className="text-sm text-muted-foreground">아직 질문이 없습니다.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function StatusCard({
  title,
  description,
  icon,
  done,
  updatedAt,
  href,
  color,
  loading,
  questionCount,
}: {
  title: string
  description: string
  icon: React.ReactNode
  done: boolean
  updatedAt?: string
  href: string
  color: 'blue' | 'teal' | 'purple'
  loading: boolean
  questionCount?: number
}) {
  const colorMap = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  }
  const dotColor = {
    blue: 'bg-blue-500',
    teal: 'bg-teal-500',
    purple: 'bg-purple-500',
  }

  return (
    <Link href={href}>
      <Card className="transition-all hover:shadow-soft hover:-translate-y-0.5 cursor-pointer">
        <CardContent className="p-4">
          {loading ? (
            <div className="h-20 animate-pulse rounded-lg bg-muted" />
          ) : (
            <>
              <div className="flex items-start justify-between mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${colorMap[color]}`}>
                  {icon}
                </div>
                {done ? (
                  <CheckCircle className="h-5 w-5 text-green-500" />
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <h3 className="font-semibold text-foreground">{title}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
              {done && updatedAt && (
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatDate(updatedAt)}
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </Link>
  )
}
