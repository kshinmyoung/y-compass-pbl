'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { cn } from '@/lib/utils'
import {
  Compass, LayoutDashboard, BookOpen, Brain, MessageSquare,
  Users, CalendarDays, BarChart3, ChevronRight, Shield, GraduationCap,
} from 'lucide-react'

interface NavItem { href: string; label: string; icon: React.ReactNode }

const studentNavItems: NavItem[] = [
  { href: '/app/dashboard', label: '대시보드', icon: <LayoutDashboard className="h-4 w-4" /> },
  { href: '/app/pbl',       label: 'PBL 차트',   icon: <BookOpen className="h-4 w-4" /> },
  { href: '/app/kwl',       label: 'KWL 성찰일지', icon: <Brain className="h-4 w-4" /> },
  { href: '/app/questions', label: '질문 게시판', icon: <MessageSquare className="h-4 w-4" /> },
]

// admin 전용 추가 메뉴 (사용자 관리)
const adminOnlyNavItems: NavItem[] = [
  { href: '/admin/users', label: '사용자 관리', icon: <Users className="h-4 w-4" /> },
]

// instructor + admin 공통 메뉴
const instructorNavItems: NavItem[] = [
  { href: '/admin/analytics', label: '학습 분석',  icon: <BarChart3 className="h-4 w-4" /> },
  { href: '/admin/sessions',  label: '세션 관리',  icon: <CalendarDays className="h-4 w-4" /> },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const role = session?.user?.role

  const isAdmin      = role === 'admin'
  const isInstructor = role === 'instructor'
  const isStudent    = role === 'student'

  return (
    <aside
      className="fixed left-0 top-0 z-30 flex h-screen w-60 flex-col"
      style={{ background: 'hsl(var(--sidebar-bg))', borderRight: '1px solid hsl(var(--sidebar-border))' }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6"
        style={{ borderBottom: '1px solid hsl(var(--sidebar-border))' }}>
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
          <Compass className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">Y-COMPASS</p>
          <p className="text-xs" style={{ color: 'hsl(var(--sidebar-fg))' }}>PBL Learning</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {/* 학생 메뉴 — 학생만 표시 */}
        {isStudent && (
          <NavSection label="학습" items={studentNavItems} pathname={pathname} />
        )}

        {/* 교수자·관리자 공통 — 수업 관리 메뉴 */}
        {(isInstructor || isAdmin) && (
          <NavSection label="수업 관리" items={instructorNavItems} pathname={pathname} />
        )}

        {/* 관리자 전용 — 사용자 관리 */}
        {isAdmin && (
          <NavSection label="시스템 관리" items={adminOnlyNavItems} pathname={pathname} />
        )}

        {/* 관리자는 학생 페이지도 접근 가능하도록 링크 제공 */}
        {isAdmin && (
          <NavSection
            label="학습 도구"
            items={studentNavItems}
            pathname={pathname}
          />
        )}
      </nav>

      {/* Footer — 사용자 정보 */}
      <div className="px-3 py-4" style={{ borderTop: '1px solid hsl(var(--sidebar-border))' }}>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2"
          style={{ background: 'hsl(var(--sidebar-hover))' }}>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 shrink-0">
            {isAdmin ? (
              <Shield className="h-4 w-4" style={{ color: 'hsl(221 83% 70%)' }} />
            ) : isInstructor ? (
              <GraduationCap className="h-4 w-4" style={{ color: 'hsl(142 70% 60%)' }} />
            ) : (
              <span className="text-xs font-bold" style={{ color: 'hsl(221 83% 70%)' }}>
                {session?.user?.name?.[0] || 'U'}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{session?.user?.name}</p>
            <p className="text-xs" style={{ color: 'hsl(var(--sidebar-fg))' }}>
              {isAdmin ? '관리자' : isInstructor ? '교수자' : session?.user?.studentId}
            </p>
          </div>
        </div>
      </div>
    </aside>
  )
}

function NavSection({ label, items, pathname }: { label: string; items: NavItem[]; pathname: string }) {
  return (
    <div className="mb-5">
      <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider"
        style={{ color: 'hsl(215 15% 55%)' }}>
        {label}
      </p>
      <ul className="space-y-1">
        {items.map((item) => <NavLink key={item.href} item={item} pathname={pathname} />)}
      </ul>
    </div>
  )
}

function NavLink({ item, pathname }: { item: NavItem; pathname: string }) {
  const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
  return (
    <li>
      <Link
        href={item.href}
        className={cn(
          'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
          isActive ? 'bg-primary text-white' : 'hover:text-white'
        )}
        style={isActive ? {} : { color: 'hsl(var(--sidebar-fg))' }}
        onMouseEnter={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'hsl(var(--sidebar-hover))' }}
        onMouseLeave={(e) => { if (!isActive) (e.currentTarget as HTMLElement).style.background = 'transparent' }}
      >
        <span className={isActive ? 'text-white' : 'text-current'}>{item.icon}</span>
        <span className="flex-1">{item.label}</span>
        {isActive && <ChevronRight className="h-3 w-3 opacity-60" />}
      </Link>
    </li>
  )
}
