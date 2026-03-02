'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Users, Plus, Search, RefreshCw, Eye, EyeOff, UserCheck, UserX,
  Key, Trash2, Download, X, Loader2
} from 'lucide-react'
import { formatDate } from '@/lib/utils'

interface User {
  id: string
  studentId: string
  name: string
  role: string
  isActive: boolean
  createdAt: string
  lastLoginAt?: string | null
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [resetUserId, setResetUserId] = useState<string | null>(null)
  const [newPassword, setNewPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [resetting, setResetting] = useState(false)

  // Add user form
  const [newUser, setNewUser] = useState({ studentId: '', name: '', password: '', role: 'student' })
  const [addError, setAddError] = useState('')
  const [adding, setAdding] = useState(false)

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/users')
      const data = await res.json()
      setUsers(Array.isArray(data) ? data : [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newUser.studentId || !newUser.name || !newUser.password) {
      setAddError('모든 필드를 입력해주세요.')
      return
    }
    setAdding(true)
    setAddError('')
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newUser),
      })
      const data = await res.json()
      if (res.ok) {
        setUsers([data, ...users])
        setNewUser({ studentId: '', name: '', password: '', role: 'student' })
        setShowAddForm(false)
      } else {
        setAddError(data.error || '등록 실패')
      }
    } finally {
      setAdding(false)
    }
  }

  const handleToggleActive = async (user: User) => {
    const res = await fetch(`/api/admin/users/${user.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !user.isActive }),
    })
    const data = await res.json()
    if (res.ok) {
      setUsers(users.map((u) => (u.id === user.id ? data : u)))
    }
  }

  const handleResetPassword = async (userId: string) => {
    if (!newPassword) return
    setResetting(true)
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      })
      if (res.ok) {
        setResetUserId(null)
        setNewPassword('')
        alert('비밀번호가 재설정되었습니다.')
      }
    } finally {
      setResetting(false)
    }
  }

  const handleDelete = async (user: User) => {
    if (!confirm(`${user.name}(${user.studentId}) 계정을 삭제하시겠습니까?`)) return
    const res = await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' })
    if (res.ok) {
      setUsers(users.filter((u) => u.id !== user.id))
    }
  }

  const handleExportCSV = () => {
    const header = ['학번', '이름', '역할', '활성화', '생성일', '마지막 로그인']
    const rows = filteredUsers.map((u) => [
      u.studentId,
      u.name,
      u.role === 'admin' ? '관리자' : u.role === 'instructor' ? '교수자' : '학생',
      u.isActive ? '활성' : '비활성',
      u.createdAt,
      u.lastLoginAt || '-',
    ])
    const csv = [header, ...rows].map((row) => row.join(',')).join('\n')
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'users.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const filteredUsers = users.filter((u) => {
    if (!searchTerm) return true
    return u.name.includes(searchTerm) || u.studentId.includes(searchTerm)
  })

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users className="h-6 w-6 text-primary" />
            사용자 관리
          </h1>
          <p className="text-muted-foreground mt-1">
            {users.length}명 등록 · {users.filter((u) => u.isActive).length}명 활성
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2">
            <Download className="h-4 w-4" />
            CSV
          </Button>
          <Button onClick={() => setShowAddForm(!showAddForm)} size="sm" className="gap-2">
            {showAddForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showAddForm ? '취소' : '사용자 추가'}
          </Button>
        </div>
      </div>

      {/* Add User Form */}
      {showAddForm && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-5">
            <h3 className="mb-4 font-semibold flex items-center gap-2 text-foreground">
              <Plus className="h-4 w-4 text-primary" />
              새 사용자 등록
            </h3>
            {addError && (
              <div className="mb-3 rounded-lg bg-danger/10 p-3 text-sm text-danger">{addError}</div>
            )}
            <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="학번"
                value={newUser.studentId}
                onChange={(e) => setNewUser({ ...newUser, studentId: e.target.value })}
                className="h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="text"
                placeholder="이름"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                className="h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="password"
                placeholder="초기 비밀번호"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                className="h-10 rounded-xl border border-input bg-background px-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <div className="flex gap-2">
                {[
                  { val: 'student', label: '학생' },
                  { val: 'instructor', label: '교수자' },
                  { val: 'admin', label: '관리자' },
                ].map((r) => (
                  <button
                    key={r.val}
                    type="button"
                    onClick={() => setNewUser({ ...newUser, role: r.val })}
                    className={`flex-1 h-10 rounded-xl border text-sm font-medium transition-colors ${
                      newUser.role === r.val
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'bg-background border-input text-muted-foreground hover:bg-muted'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              <div className="sm:col-span-2 flex justify-end">
                <Button type="submit" disabled={adding} className="gap-2">
                  {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                  등록
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Password Reset Modal */}
      {resetUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setResetUserId(null)} />
          <div className="relative z-50 w-full max-w-sm rounded-2xl bg-card p-6 shadow-lg">
            <h3 className="mb-4 font-semibold text-foreground flex items-center gap-2">
              <Key className="h-4 w-4 text-primary" />
              비밀번호 재설정
            </h3>
            <div className="relative mb-4">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="새 비밀번호"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full h-10 rounded-xl border border-input bg-background px-4 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setResetUserId(null)}>취소</Button>
              <Button
                size="sm"
                onClick={() => handleResetPassword(resetUserId)}
                disabled={!newPassword || resetting}
                className="gap-2"
              >
                {resetting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Key className="h-4 w-4" />}
                재설정
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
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

      {/* Users Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-12 animate-pulse rounded-lg bg-muted" />)}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-muted/50">
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">학번</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">이름</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">역할</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">상태</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">생성일</th>
                    <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">마지막 로그인</th>
                    <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">액션</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-muted-foreground">
                        등록된 사용자가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                        <td className="px-4 py-3 text-sm font-mono text-foreground">{user.studentId}</td>
                        <td className="px-4 py-3 text-sm font-medium text-foreground">{user.name}</td>
                        <td className="px-4 py-3">
                          <Badge variant={user.role === 'admin' ? 'default' : user.role === 'instructor' ? 'secondary' : 'outline'} className="text-xs">
                            {user.role === 'admin' ? '관리자' : user.role === 'instructor' ? '교수자' : '학생'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={user.isActive ? 'success' : 'destructive'}
                            className="text-xs gap-1"
                          >
                            {user.isActive ? (
                              <><UserCheck className="h-3 w-3" />활성</>
                            ) : (
                              <><UserX className="h-3 w-3" />비활성</>
                            )}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(user.createdAt)}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {user.lastLoginAt ? formatDate(user.lastLoginAt) : '미로그인'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => handleToggleActive(user)}
                              title={user.isActive ? '비활성화' : '활성화'}
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                            >
                              {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                            </button>
                            <button
                              onClick={() => { setResetUserId(user.id); setNewPassword(''); setShowPassword(false) }}
                              title="비밀번호 재설정"
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                            >
                              <Key className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              title="삭제"
                              className="p-1.5 rounded-lg text-muted-foreground hover:text-danger hover:bg-danger/10 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
