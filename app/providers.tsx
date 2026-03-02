'use client'

import { SessionProvider } from 'next-auth/react'
import { SessionContextProvider } from '@/components/providers/session-context'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <SessionContextProvider>
        {children}
      </SessionContextProvider>
    </SessionProvider>
  )
}
