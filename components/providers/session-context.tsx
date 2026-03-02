'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export interface PblSession {
  id: string
  title: string
  description?: string | null
  createdAt: string | Date
  creator?: { name: string }
}

interface SessionContextType {
  selectedSessionId: string | null
  setSelectedSessionId: (id: string | null) => void
  sessions: PblSession[]
  setSessions: (sessions: PblSession[]) => void
  selectedSession: PblSession | null
}

const SessionContext = createContext<SessionContextType>({
  selectedSessionId: null,
  setSelectedSessionId: () => {},
  sessions: [],
  setSessions: () => {},
  selectedSession: null,
})

export function SessionContextProvider({ children }: { children: React.ReactNode }) {
  const [selectedSessionId, setSelectedSessionIdState] = useState<string | null>(null)
  const [sessions, setSessions] = useState<PblSession[]>([])

  const setSelectedSessionId = (id: string | null) => {
    setSelectedSessionIdState(id)
    if (id) {
      localStorage.setItem('selectedSessionId', id)
    } else {
      localStorage.removeItem('selectedSessionId')
    }
  }

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('selectedSessionId')
    if (stored) {
      setSelectedSessionIdState(stored)
    }
  }, [])

  // Auto-select first session when sessions load if none selected
  useEffect(() => {
    if (sessions.length > 0 && !selectedSessionId) {
      const stored = localStorage.getItem('selectedSessionId')
      const validStored = stored && sessions.find((s) => s.id === stored)
      if (validStored) {
        setSelectedSessionIdState(stored!)
      } else {
        setSelectedSessionId(sessions[0].id)
      }
    }
  }, [sessions])

  const selectedSession = sessions.find((s) => s.id === selectedSessionId) ?? null

  return (
    <SessionContext.Provider
      value={{
        selectedSessionId,
        setSelectedSessionId,
        sessions,
        setSessions,
        selectedSession,
      }}
    >
      {children}
    </SessionContext.Provider>
  )
}

export function useSessionContext() {
  return useContext(SessionContext)
}
