import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { CATALOG } from '../data/catalog'
import { withLiveDemoBoosts } from '../lib/boost'
import { readUserAds, writeUserAds } from '../lib/storage'
import type { Ad } from '../types'

type AdsContextValue = {
  userAds: Ad[]
  ads: Ad[]
  saveWarning: string | null
  publish: (ad: Ad) => void
  remove: (id: string) => void
}

const AdsContext = createContext<AdsContextValue | null>(null)

export function AdsProvider({ children }: { children: ReactNode }) {
  const [userAds, setUserAds] = useState<Ad[]>(readUserAds)
  const [saveWarning, setSaveWarning] = useState<string | null>(null)
  const ready = useRef(false)

  useEffect(() => {
    if (!ready.current) {
      ready.current = true
      return
    }
    const saved = writeUserAds(userAds)
    setSaveWarning(
      saved ? null : 'No se pudo guardar en este navegador. Si recargas, estos cambios se pierden.',
    )
  }, [userAds])

  const publish = useCallback((ad: Ad) => {
    setUserAds((list) => [ad, ...list.filter((item) => item.id !== ad.id)])
  }, [])

  const remove = useCallback((id: string) => {
    setUserAds((list) => list.filter((item) => item.id !== id))
  }, [])

  const demoAds = useMemo(() => withLiveDemoBoosts(CATALOG), [])
  const ads = useMemo(() => [...userAds, ...demoAds], [userAds, demoAds])
  const value = useMemo(
    () => ({ userAds, ads, saveWarning, publish, remove }),
    [userAds, ads, saveWarning, publish, remove],
  )

  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>
}

export function useAds() {
  const context = useContext(AdsContext)
  if (!context) throw new Error('useAds debe usarse dentro de AdsProvider')
  return context
}
