import type { Ad, TopBoost } from '../types'

/** Duración de un boost de En el Top. */
export const BOOST_DURATION_MS = 30 * 60 * 1000

const DEMO_REMAIN_MIN_SEC = 108
const DEMO_REMAIN_MAX_SEC = 29 * 60 + 36

function boostStartedAt(boost?: TopBoost | null): number | null {
  if (!boost?.active || !boost.boostedAt) return null
  const started = Date.parse(boost.boostedAt)
  return Number.isFinite(started) ? started : null
}

/** Milisegundos restantes del boost de 30 minutos. 0 si no hay boost vivo. */
export function remainingBoostMs(ad: { topBoost?: TopBoost | null }, now = Date.now()): number {
  const started = boostStartedAt(ad.topBoost)
  if (started == null) return 0
  return Math.max(0, started + BOOST_DURATION_MS - now)
}

/** Reloj `MM:SS` del tiempo restante. */
export function formatBoostClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

/** Boost activo y todavía dentro de la ventana de 30 minutos. */
export function isTopBoosted(ad: { topBoost?: TopBoost | null }, now = Date.now()): boolean {
  return remainingBoostMs(ad, now) > 0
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
export function topQueue(ads: Ad[], now = Date.now()): Ad[] {
  return sortTopFifo(ads.filter((ad) => isTopBoosted(ad, now)))
}

/**
 * Recalcula los boosts demo al cargar la página para que el contador
 * siempre caiga en 01:00–29:59, respetando el orden FIFO original.
 * El primero de la cola tiene menos tiempo restante; el último, cerca de 29:xx.
 */
export function withLiveDemoBoosts(ads: Ad[], now = Date.now()): Ad[] {
  const boosted = sortTopFifo(ads.filter((ad) => ad.demo && Boolean(boostStartedAt(ad.topBoost))))
  if (boosted.length === 0) return ads
  const last = Math.max(boosted.length - 1, 1)
  const remainById = new Map<string, number>()
  boosted.forEach((ad, index) => {
    const remainSec = Math.round(DEMO_REMAIN_MIN_SEC + ((DEMO_REMAIN_MAX_SEC - DEMO_REMAIN_MIN_SEC) * index) / last)
    remainById.set(ad.id, remainSec)
  })
  return ads.map((ad) => {
    const remainSec = remainById.get(ad.id)
    if (remainSec == null || !ad.topBoost) return ad
    const boostedAt = new Date(now - (BOOST_DURATION_MS - remainSec * 1000)).toISOString()
    return { ...ad, topBoost: { ...ad.topBoost, boostedAt } }
  })
}
