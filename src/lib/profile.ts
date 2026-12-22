import type { Ad, Review } from '../types'
import { isTopBoosted } from './boost'
import { asset, categoryLabel, cop, modalityLabel, planLabel, planOf, unitLabel } from './format'
import { coverFor, type Cover } from './media'

export type ProfilePost = {
  id: string
  src: string
  position: string
  caption: string
  location: string
  dateLabel: string
  likes: number
  comments: number
}

export type ProfileHighlight = {
  id: string
  label: string
  title: string
  body: string[]
}

export type ModelProfile = {
  handle: string
  cover: Cover
  posts: ProfilePost[]
  highlights: ProfileHighlight[]
  reviews: Review[]
  followers: number
  following: number
}

const POOL = [
  'hero.jpg',
  'editorial/hotel.jpg',
  'editorial/salon.jpg',
  'editorial/costa.jpg',
  'editorial/caribe.jpg',
  'editorial/andes.jpg',
  'editorial/cali.jpg',
  'editorial/andina.jpg',
  'editorial/poblado.jpg',
  'hero/slide-1.webp',
  'hero/slide-2.webp',
  'hero/slide-3.webp',
] as const

const FRAMES = [
  '50% 22%',
  '38% 34%',
  '62% 30%',
  '46% 42%',
  '32% 38%',
  '68% 36%',
  '54% 26%',
  '42% 48%',
  '58% 40%',
] as const

const dateFormat = new Intl.DateTimeFormat('es-CO', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

function hash(input: string) {
  let value = 2166136261
  for (let index = 0; index < input.length; index += 1) {
    value ^= input.charCodeAt(index)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

function pick<T>(list: readonly T[], seed: number, offset = 0) {
  return list[(seed + offset) % list.length]
}

export function handleFromName(name: string) {
  const slug = name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
  return `@${slug || 'perfil'}`
}

function extraReviews(ad: Ad): Review[] {
  if (!ad.demo) return []
  const seed = hash(ad.id)
  const pool: Review[] = [
    {
      author: 'Martín G.',
      text: `La ficha de ${ad.city} coincidió con lo publicado. Trato claro y horario respetado.`,
      score: 5,
    },
    {
      author: 'Laura C.',
      text: `Confirmó ${ad.coverage || ad.city} antes de la cita. Sin cambios de última hora.`,
      score: 4,
    },
    {
      author: 'Julián M.',
      text: `La tarifa de ${cop(ad.price)} por ${unitLabel(ad.unit)} fue exactamente la del anuncio.`,
      score: 5,
    },
  ]
  return [pool[seed % pool.length], pool[(seed + 1) % pool.length]]
}

function postCaption(ad: Ad, index: number) {
  const lines = [
    ad.title,
    `${ad.city} · ${modalityLabel(ad.modality)}. ${ad.coverage || 'Cobertura por confirmar.'}`,
    ad.availability || 'Disponibilidad con cita previa.',
    ad.description.split('\n')[0] ?? ad.title,
    `Plan ${planLabel(planOf(ad))} en PRIVATA.`,
    `${categoryLabel(ad.category)} en ${ad.city}.`,
    `Tarifa desde ${cop(ad.price)} / ${unitLabel(ad.unit)}.`,
    'Cita previa, zona confirmada y trato discreto.',
    ad.demo ? 'Perfil ficticio de demostración.' : 'Anuncio publicado en este navegador.',
  ]
  return lines[index % lines.length]
}

export function profileFor(ad: Ad): ModelProfile {
  const seed = hash(ad.id)
  const cover = coverFor(ad)
  const count = 6 + (seed % 4)
  const created = Number.isFinite(ad.createdAt) ? ad.createdAt : Date.UTC(2026, 11, 12)
  const posts: ProfilePost[] = Array.from({ length: count }, (_, index) => {
    const fromPool = asset(pick(POOL, seed, index + 1))
    const src = index === 0 ? cover.src : fromPool
    const position = index === 0 ? cover.position : pick(FRAMES, seed, index)
    const when = new Date(created - index * 36 * 60 * 60 * 1000)
    return {
      id: `${ad.id}-post-${index + 1}`,
      src,
      position,
      caption: postCaption(ad, index),
      location: ad.coverage || ad.city,
      dateLabel: dateFormat.format(when),
      likes: 18 + ((seed + index * 13) % 140),
      comments: 2 + ((seed + index * 7) % 16),
    }
  })

  const reviews = [...(ad.review ? [ad.review] : []), ...extraReviews(ad)].filter(
    (item, index, list) => list.findIndex((other) => other.author === item.author && other.text === item.text) === index,
  )

  const followers =
    160 +
    (ad.reviewCount || 0) * 19 +
    (planOf(ad) === 'diamante' ? 480 : planOf(ad) === 'oro' ? 240 : 90) +
    (isTopBoosted(ad) ? 70 : 0) +
    (seed % 40)

  return {
    handle: handleFromName(ad.name || 'perfil'),
    cover,
    posts,
    followers,
    following: 42 + (seed % 28),
    reviews,
    highlights: [
      {
        id: 'tarifas',
        label: 'Tarifas',
        title: 'Tarifa base',
        body: [
          `${cop(ad.price)} / ${unitLabel(ad.unit)}`,
          `Plan ${planLabel(planOf(ad))}.`,
          ad.demo ? 'Valor de demostración, sin cobro real.' : 'Tarifa publicada en este anuncio.',
        ],
      },
      {
        id: 'zona',
        label: 'Zona',
        title: 'Ciudad y cobertura',
        body: [ad.city || 'Ciudad por confirmar', ad.coverage || 'Cobertura por confirmar'],
      },
      {
        id: 'disponibilidad',
        label: 'Disponibilidad',
        title: 'Horario',
        body: [ad.availability || 'Disponibilidad con cita previa.', `Modalidad: ${modalityLabel(ad.modality)}.`],
      },
      {
        id: 'servicios',
        label: 'Servicios',
        title: 'Categoría y modalidad',
        body: [
          categoryLabel(ad.category),
          modalityLabel(ad.modality),
          ad.title || 'Anuncio de compañía',
        ],
      },
      {
        id: 'resenas',
        label: 'Reseñas',
        title: ad.reviewCount > 0 ? `Calificación ${ad.rating.toFixed(1)}` : 'Reseñas',
        body:
          reviews.length > 0
            ? reviews.slice(0, 2).map((item) => `${item.author}: ${item.text}`)
            : ['Todavía no hay reseñas en esta ficha.'],
      },
    ],
  }
}
