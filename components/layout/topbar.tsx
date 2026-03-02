'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useSessionContext } from '@/components/providers/session-context'
import { Select, SelectContent, SelectItem } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import {
  LogOut,
  ChevronDown,
  Bell,
  Compass,
  CalendarDays,
} from 'lucide-react'

export function Topbar() {
  const { data: authSession } = useSession()
  const { selectedSessionId, setSelectedSessionId, sessions, setSessions, selectedSession } =
    useSessionContext()
  const [dropdownOpen, setDropdownOpen] = useState(false)

  useEffect(() => {
    fetch('/api/sessions')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSessions(data)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <header className="fixed left-60 right-0 top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card px-6 shadow-sm">
      {/* Left: Session Selector */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground font-medium">세션:</span>
        </div>
        <div className="w-60">
          {sessions.length > 0 ? (
            <Select
              value={selectedSessionId ?? ''}
              onValueChange={setSelectedSessionId}
              placeholder="세션 선택..."
            >
              <SelectContent>
                {sessions.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="flex h-9 items-center rounded-lg border border-input bg-muted px-3 text-sm text-muted-foreground">
              세션이 없습니다
            </div>
          )}
        </div>
        {selectedSession && (
          <span className="hidden rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary sm:inline">
            {selectedSession.title}
          </span>
        )}
      </div>

      {/* Right: User Info + Logout */}
      <div className="flex items-center gap-3">
        <div className="hidden flex-col items-end sm:flex">
          <span className="text-sm font-semibold text-foreground">{authSession?.user?.name}</span>
          <span className="text-xs text-muted-foreground">
            {authSession?.user?.role === 'admin' ? '관리자' : authSession?.user?.studentId}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="gap-1.5 text-muted-foreground hover:text-foreground"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">로그아웃</span>
        </Button>
      </div>
    </header>
  )
}
