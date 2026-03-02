'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Compass, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const [studentId, setStudentId] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!studentId.trim() || !password) {
      setError('학번과 비밀번호를 입력해주세요.')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        studentId: studentId.trim(),
        password,
        redirect: false,
      })

      if (result?.error) {
        setError(result.error)
      } else {
        // Redirect based on role will be handled by middleware
        router.push('/app/dashboard')
        router.refresh()
      }
    } catch (err) {
      setError('로그인 중 오류가 발생했습니다.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left: Branding Panel */}
      <div className="hidden lg:flex w-1/2 flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-12 text-white">
        <div className="max-w-sm text-center">
          {/* Logo/Compass Visual */}
          <div className="mx-auto mb-8 relative flex h-32 w-32 items-center justify-center">
            <div className="absolute inset-0 rounded-full border border-blue-400/30 animate-[spin_20s_linear_infinite]" />
            <div className="absolute inset-4 rounded-full border border-blue-400/20 animate-[spin_15s_linear_infinite_reverse]" />
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600/30 backdrop-blur-sm">
              <Compass className="h-10 w-10 text-blue-400" strokeWidth={1.5} />
            </div>
          </div>

          <h1 className="mb-3 text-4xl font-bold">Y-COMPASS</h1>
          <p className="mb-6 text-blue-300 font-medium">PBL 학습 지원 플랫폼</p>
          <p className="text-slate-400 text-sm leading-relaxed">
            항해자가 나침반으로 방향을 찾듯,<br />
            여러분의 학습 여정을 안내합니다.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4 text-center">
            {[
              { label: 'PBL 차트', sub: '문제 해결 사고' },
              { label: 'KWL 성찰', sub: '메타인지 강화' },
              { label: 'Q&A 게시판', sub: '심층 질의응답' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white/5 p-3">
                <p className="text-sm font-semibold text-blue-300">{item.label}</p>
                <p className="text-xs text-slate-400 mt-0.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="flex w-full items-center justify-center bg-background px-6 py-12 lg:w-1/2">
        <div className="w-full max-w-sm">
          {/* Mobile Logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary">
              <Compass className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-foreground">Y-COMPASS</p>
              <p className="text-xs text-muted-foreground">PBL Learning</p>
            </div>
          </div>

          <h2 className="mb-1 text-3xl font-bold text-foreground">로그인</h2>
          <p className="mb-8 text-sm text-muted-foreground">
            관리자가 등록한 학번으로 로그인하세요
          </p>

          {error && (
            <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="studentId">
                학번
              </label>
              <input
                id="studentId"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="학번을 입력하세요"
                className="flex h-11 w-full rounded-xl border border-input bg-background px-4 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                autoComplete="username"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                비밀번호
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="비밀번호를 입력하세요"
                  className="flex h-11 w-full rounded-xl border border-input bg-background px-4 pr-11 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  autoComplete="current-password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  로그인 중...
                </>
              ) : (
                '로그인'
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            계정이 없으신가요?{' '}
            <span className="text-primary font-medium">관리자에게 문의하세요.</span>
          </p>
        </div>
      </div>
    </div>
  )
}
