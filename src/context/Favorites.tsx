import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

const KEY = 'privata.favorites.v1'

function read() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return [] as string[]
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string')
  } catch {
    return []
  }
}

function write(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
    return true
  } catch {
    return false
  }
}

type FavoritesValue = {
  has: (id: string) => boolean
  toggle: (id: string) => void
}

const FavoritesContext = createContext<FavoritesValue | null>(null)

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>(read)
  const toggle = useCallback((id: string) => {
    setIds((current) => {
      const next = current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
      write(next)
      return next
    })
  }, [])
  const value = useMemo<FavoritesValue>(
    () => ({
      has: (id: string) => ids.includes(id),
      toggle,
    }),
    [ids, toggle],
  )
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) throw new Error('useFavorites debe usarse dentro de FavoritesProvider')
  return context
}
