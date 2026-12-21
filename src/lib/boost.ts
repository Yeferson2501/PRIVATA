import type { Ad, TopBoost } from '../types'

/** Boost activo con marca de tiempo: el anuncio entra a la cola de En el Top. */
export function isTopBoosted(ad: { topBoost?: TopBoost | null }): boolean {
  return Boolean(ad.topBoost?.active && ad.topBoost.boostedAt)
}

/**
 * Orden FIFO de En el Top.
 * Primero en entrar (`boostedAt` más antiguo) aparece primero y es el primero
 * en salir cuando la cola avanza. Empates se resuelven por `createdAt`.
 */
export function sortTopFifo<T extends { topBoost?: TopBoost | null; createdAt: number }>(list: T[]): T[] {
  return [...list].sort((a, b) => {
    const aAt = a.topBoost?.boostedAt ?? ''
    const bAt = b.topBoost?.boostedAt ?? ''
    if (aAt !== bAt) return aAt.localeCompare(bAt)
    return a.createdAt - b.createdAt
  })
}

/** Anuncios con boost activo, en orden FIFO. Siguen perteneciendo a su plan. */
export function topQueue(ads: Ad[]): Ad[] {
  return sortTopFifo(ads.filter(isTopBoosted))
}
