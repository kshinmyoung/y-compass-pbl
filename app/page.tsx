import Link from 'next/link'
import { Compass, BookOpen, Brain, MessageSquare, ArrowRight, Anchor, Navigation, Target, Users } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      {/* Navigation */}
      <nav className="container mx-auto flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
            <Compass className="h-6 w-6 text-white" />
          </div>
          <div>
            <span className="text-xl font-bold">Y-COMPASS</span>
            <span className="ml-2 text-xs text-blue-300 font-medium">PBL Learning</span>
          </div>
        </div>
        <Link
          href="/login"
          className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-blue-500 hover:scale-105 active:scale-100"
        >
          로그인
          <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pb-20 pt-16 text-center">
        {/* Decorative compass image placeholder */}
        <div className="mx-auto mb-8 flex h-40 w-40 items-center justify-center rounded-full border border-blue-500/30 bg-gradient-to-br from-blue-600/20 to-blue-900/20 backdrop-blur-sm">
          <div className="relative">
            <Compass className="h-20 w-20 text-blue-400 opacity-80" strokeWidth={1.5} />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="h-3 w-3 rounded-full bg-blue-400" />
            </div>
          </div>
        </div>

        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-300">
          <Navigation className="h-3.5 w-3.5" />
          문제 기반 학습(PBL) 지원 플랫폼
        </div>

        <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight sm:text-6xl">
          학습의 방향을 찾는
          <br />
          <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-transparent">
            나침반
          </span>
          이 되겠습니다
        </h1>

        <p className="mx-auto mb-10 max-w-2xl text-lg text-slate-300 leading-relaxed">
          Y-COMPASS는 PBL(문제 기반 학습) 환경에서 학생의 성장을 지원하는
          학습관리 플랫폼입니다. 가설을 세우고, 성찰하고, 질문하며 나아가세요.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/login"
            className="flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg transition-all hover:bg-blue-500 hover:shadow-blue-500/25"
          >
            학습 시작하기
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Features */}
      <section className="container mx-auto px-6 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold">핵심 기능</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: <BookOpen className="h-7 w-7" />,
              title: 'PBL 차트',
              desc: '가설·사실·학습과제·실천계획을 구조화하여 문제 해결 사고를 체계적으로 기록합니다.',
              color: 'from-blue-600/20 to-blue-800/20 border-blue-500/20',
              iconColor: 'text-blue-400',
            },
            {
              icon: <Brain className="h-7 w-7" />,
              title: 'KWL 성찰일지',
              desc: '알고 있는 것, 알고 싶은 것, 배운 것을 통해 메타인지 역량을 강화합니다.',
              color: 'from-teal-600/20 to-teal-800/20 border-teal-500/20',
              iconColor: 'text-teal-400',
            },
            {
              icon: <MessageSquare className="h-7 w-7" />,
              title: '질문 게시판',
              desc: '공개/비공개 질문을 게시하고 교수자의 전문적인 답변을 받아 심층 학습을 유도합니다.',
              color: 'from-purple-600/20 to-purple-800/20 border-purple-500/20',
              iconColor: 'text-purple-400',
            },
            {
              icon: <Target className="h-7 w-7" />,
              title: '학습 분석',
              desc: '세션별 참여도와 학습 현황을 시각화하여 효과적인 학습 지도를 지원합니다.',
              color: 'from-orange-600/20 to-orange-800/20 border-orange-500/20',
              iconColor: 'text-orange-400',
            },
          ].map((f) => (
            <div
              key={f.title}
              className={`rounded-2xl border bg-gradient-to-br p-6 backdrop-blur-sm transition-all hover:-translate-y-1 ${f.color}`}
            >
              <div className={`mb-4 ${f.iconColor}`}>{f.icon}</div>
              <h3 className="mb-2 text-lg font-semibold">{f.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="container mx-auto px-6 py-12">
        <div className="rounded-3xl border border-blue-500/20 bg-blue-600/10 p-10 text-center backdrop-blur-sm">
          <div className="mb-3 flex justify-center">
            <Anchor className="h-8 w-8 text-blue-400" />
          </div>
          <h2 className="mb-4 text-3xl font-bold">Y-COMPASS와 함께</h2>
          <p className="mb-8 text-slate-300 max-w-xl mx-auto">
            항해자가 나침반으로 방향을 찾듯, 여러분의 학습 여정을 가이드하겠습니다.
          </p>
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-4xl font-bold text-blue-400">PBL</p>
              <p className="text-sm text-slate-400">체계적 문제 해결</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-teal-400">KWL</p>
              <p className="text-sm text-slate-400">메타인지 성찰</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-purple-400">Q&A</p>
              <p className="text-sm text-slate-400">심층 질의응답</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="container mx-auto border-t border-slate-800 px-6 py-8 text-center text-sm text-slate-500">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Compass className="h-4 w-4" />
          <span className="font-semibold text-slate-400">Y-COMPASS</span>
        </div>
        <p>PBL 학습 지원 플랫폼 · 관리자가 사전 등록한 계정으로만 로그인 가능합니다.</p>
      </footer>
    </div>
  )
}
