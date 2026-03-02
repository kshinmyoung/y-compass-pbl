'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { cn } from '@/lib/utils'
import {
  Compass,
  LayoutDashboard,
  BookOpen,
  Brain,
  MessageSquare,
  Users,
  CalendarDays,
  BarChart3,
  ChevronRight,
  Shield,
} from 'lucide-react'

interface NavItem {
  href: string
  label: string
  icon: React.ReactNode
  adminOnly?: boolean
}

const studentNavItems: NavItem[] = [
  {
    href: '/app/dashboard',
    label: '대시보드',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    href: '/app/pbl',
    label: 'PBL 차트',
    icon: <BookOpen className="h-4 w-4" />,
  },
  {
    href: '/app/kwl',
    label: 'KWL 성찰일지',
    icon: <Brain className="h-4 w-4" />,
  },
  {
    href: '/app/questions',
    label: '질문 게시판',
    icon: <MessageSquare className="h-4 w-4" />,
  },
]

const adminNavItems: NavItem[] = [
  {
    href: '/admin/analytics',
    label: '학습 분석',
    icon: <BarChart3 className="h-4 w-4" />,
    adminOnly: true,
  },
  {
    href: '/admin/sessions',
    label: '세션 관리',
    icon: <CalendarDays className="h-4 w-4" />,
    adminOnly: true,
  },
  {
    href: '/admin/users',
    label: '사용자 관리',
    icon: <Users className="h-4 w-4" />,
    adminOnly: true,
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const { data: session } = useSession()
  const isAdmin = session?.user?.role === 'admin'

  return (
    <aside className="fixed left-0 top-0 z-30 flex h-screen w-60 flex-col"
      style={{
        background: 'hsl(var(--sidebar-bg))',
        borderRight: '1px solid hsl(var(--sidebar-border))',
      }}
    >
      {/* Logo */}
      <div className="flex h-16 items-center gap-3 px-6"
        style={{ borderBottom: '1px solid hsl(var(--sidebar-border))' }}
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
          <Compass className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm font-bold text-white">Y-COMPASS</p>
          <p className="text-xs" style={{ color: 'hsl(var(--sidebar-fg))' }}>PBL Learning</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        {/* Student Section */}
        <div className="mb-4">
          <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider"
            style={{ color: 'hsl(215 15% 55%)' }}
          >
            학습
          </p>
          <ul className="space-y-1">
            {studentNavItems.map((item) => (
              <NavLink key={item.href} item={item} pathname={pathname} />
            ))}
          </ul>
        </div>

        {/* Admin Section */}
        {isAdmin && (
          <div className="mb-4">
            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'hsl(215 15% 55%)' }}
            >
              관리자
            </p>
            <ul className="space-y-1">
              {adminNavItems.map((item) => (
                <NavLink key={item.href} item={item} pathname={pathname} />
              ))}
            </ul>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="px-3 py-4" style={{ borderTop: '1px solid hsl(var(--sidebar-border))' }}>
        <div className="flex items-center gap-3 rounded-xl px-3 py-2"
          style={{ background: 'hsl(var(--sidebar-hover))' }}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20">
            {isAdmin ? (
              <Shield className="h-4 w-4 text-primary-foreground" style={{ color: 'hsl(221 83% 70%)' }} />
            ) : (
              <span className="text-xs font-bold" style={{ color: 'hsl(221 83% 70%)' }}>
                {session?.user?.name?.[0] || 'U'}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">{session?.user?.name}</p>
            <p className="text-xs" style={{ color: 'hsl(var(--sidebar-fg))' }}>
              {isAdmin ? '관리자' : session?.user?.studentId}
            </p>
          </div>
        </div>
      </div>
    </aside>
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
          isActive
            ? 'bg-primary text-white'
            : 'hover:text-white'
        )}
        style={
          isActive
            ? {}
            : {
                color: 'hsl(var(--sidebar-fg))',
              }
        }
        onMouseEnter={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.background = 'hsl(var(--sidebar-hover))'
          }
        }}
        onMouseLeave={(e) => {
          if (!isActive) {
            (e.currentTarget as HTMLElement).style.background = 'transparent'
          }
        }}
      >
        <span className={cn(isActive ? 'text-white' : 'text-current')}>{item.icon}</span>
        <span className="flex-1">{item.label}</span>
        {isActive && <ChevronRight className="h-3 w-3 opacity-60" />}
      </Link>
    </li>
  )
}
