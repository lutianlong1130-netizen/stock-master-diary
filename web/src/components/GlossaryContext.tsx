import React, { createContext, useContext, useState } from 'react'
import { GlossaryEntry } from '../data/glossary'

interface GlossaryContextValue {
  activeTerm: GlossaryEntry | null
  openTerm: (entry: GlossaryEntry) => void
  closeTerm: () => void
  isDrawerOpen: boolean
  setDrawerOpen: (open: boolean) => void
  onJumpToLesson?: (lessonId: string) => void
}

const GlossaryContext = createContext<GlossaryContextValue>({
  activeTerm: null,
  openTerm: () => {},
  closeTerm: () => {},
  isDrawerOpen: false,
  setDrawerOpen: () => {},
})

export function GlossaryProvider({
  children,
  onJumpToLesson,
}: {
  children: React.ReactNode
  onJumpToLesson?: (lessonId: string) => void
}) {
  const [activeTerm, setActiveTerm] = useState<GlossaryEntry | null>(null)
  const [isDrawerOpen, setDrawerOpen] = useState(false)

  return (
    <GlossaryContext.Provider
      value={{
        activeTerm,
        openTerm: (entry) => setActiveTerm(entry),
        closeTerm: () => setActiveTerm(null),
        isDrawerOpen,
        setDrawerOpen,
        onJumpToLesson,
      }}
    >
      {children}
    </GlossaryContext.Provider>
  )
}

export function useGlossary() {
  return useContext(GlossaryContext)
}
