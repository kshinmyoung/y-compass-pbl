import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  const { pathname } = request.nextUrl

  // /app/* — 로그인 필수
  if (pathname.startsWith('/app')) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url))
  }

  // /admin/* — admin 또는 instructor 접근 가능
  if (pathname.startsWith('/admin')) {
    if (!token) return NextResponse.redirect(new URL('/login', request.url))
    if (!['admin', 'instructor'].includes(token.role as string)) {
      return NextResponse.redirect(new URL('/app/dashboard', request.url))
    }
  }

  // 로그인 상태에서 /login 접근 시 역할별 리다이렉트
  if (pathname === '/login' && token) {
    if (token.role === 'admin') return NextResponse.redirect(new URL('/admin/analytics', request.url))
    if (token.role === 'instructor') return NextResponse.redirect(new URL('/admin/analytics', request.url))
    return NextResponse.redirect(new URL('/app/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/app/:path*', '/admin/:path*', '/login'],
}
