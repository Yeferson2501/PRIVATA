import { useEffect } from 'react'

export function useTitle(page?: string) {
  useEffect(() => {
    document.title = page ? `${page} — PRIVATA` : 'PRIVATA — Encuentra tu compañía ideal'
  }, [page])
}
