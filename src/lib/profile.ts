import type { Ad, CategoryId, ModalityId, PlanId } from '../types'
import { asset, categoryLabel, cop, modalityLabel, planLabel, planOf, unitLabel } from './format'
import { type Cover } from './media'

export const SET_UNLOCK_PRICE = 15000

export type ProfilePost = {
  id: string
  src: string
  position: string
  caption: string
  location: string
  dateLabel: string
  timeLabel: string
  likes: number
  comments: number
  exclusive: boolean
  photoCount: number
}

export type ProfileService = {
  title: string
  detail: string
}

export type ModelProfile = {
  handle: string
  cover: Cover
  banner: Cover
  posts: ProfilePost[]
  services: ProfileService[]
  photoCount: number
  exclusiveCount: number
  presence: 'Disponible hoy' | 'En línea'
  vipMonthly: number
  vipBundle: number
}

const LOOKS: Cover[][] = [
  [
    { src: asset('hero.jpg'), position: '58% 16%' },
    { src: asset('profile/a-face.jpg'), position: '50% 18%' },
    { src: asset('profile/a-close.jpg'), position: '48% 22%' },
    { src: asset('profile/a-body.jpg'), position: '50% 55%' },
    { src: asset('profile/a-alt.jpg'), position: '50% 28%' },
    { src: asset('profile/a-alt-face.jpg'), position: '50% 18%' },
    { src: asset('profile/a-side.jpg'), position: '42% 30%' },
    { src: asset('profile/a-mid.jpg'), position: '55% 28%' },
    { src: asset('profile/a-alt-body.jpg'), position: '50% 40%' },
  ],
  [
    { src: asset('profile/b-full.jpg'), position: '50% 22%' },
    { src: asset('profile/b-face.jpg'), position: '50% 16%' },
    { src: asset('profile/b-close.jpg'), position: '52% 20%' },
    { src: asset('profile/b-body.jpg'), position: '50% 48%' },
  ],
  [
    { src: asset('profile/c-full.jpg'), position: '62% 28%' },
    { src: asset('profile/c-face.jpg'), position: '58% 18%' },
    { src: asset('profile/c-close.jpg'), position: '55% 22%' },
    { src: asset('profile/c-body.jpg'), position: '50% 50%' },
  ],
]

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

const CATEGORY_SERVICES: Record<CategoryId, ProfileService[]> = {
  escorts: [
    {
      title: 'Acompañamiento para cenas y eventos',
      detail: 'Cenas, copas y planes con reserva, con conversación fácil y presentación cuidada.',
    },
    {
      title: 'Compañía en salidas sociales',
      detail: 'Presencia discreta en encuentros públicos, con zona y horario confirmados antes de salir.',
    },
  ],
  acompanantes: [
    {
      title: 'Acompañamiento para cenas, copas y eventos',
      detail: 'Planes sociales con cita previa, trato claro y puntualidad.',
    },
    {
      title: 'Compañía en la ciudad',
      detail: 'Salidas cortas o una tarde completa, según la disponibilidad publicada.',
    },
  ],
  modelos: [
    {
      title: 'Acompañamiento en eventos y presentaciones',
      detail: 'Presencia editorial para cenas, lanzamientos y planes con reserva.',
    },
    {
      title: 'Compañía en agenda social',
      detail: 'Encuentros acordados con anticipación, dentro de la cobertura del anuncio.',
    },
  ],
  influencers: [
    {
      title: 'Acompañamiento en eventos y planes sociales',
      detail: 'Compañía para cenas, copas y encuentros con cita previa.',
    },
    {
      title: 'Presencia en agenda pública',
      detail: 'Planes acordados con discreción y confirmación de zona antes de salir.',
    },
  ],
  vip: [
    {
      title: 'Experiencia VIP con agenda reservada',
      detail: 'Pocas citas, confirmación anticipada y un plan a medida para la noche o el evento.',
    },
    {
      title: 'Acompañamiento para cenas y veladas',
      detail: 'Cena, conversación y presencia cuidada, con el lugar confirmado de antemano.',
    },
  ],
}

const MODALITY_SERVICES: Record<ModalityId, ProfileService> = {
  presencial: {
    title: 'Atención presencial',
    detail: 'Encuentro en persona, en el punto acordado dentro de la zona de cobertura.',
  },
  domicilio: {
    title: 'Atención a domicilio',
    detail: 'Desplazamiento dentro de la cobertura publicada, con la dirección confirmada antes.',
  },
  virtual: {
    title: 'Atención virtual',
    detail: 'Conversación o videollamada en el horario publicado, sin desplazamiento.',
  },
  hotel: {
    title: 'Atención en hotel',
    detail: 'Encuentro en hotel dentro de la zona de cobertura, con el lugar confirmado antes.',
  },
}

export function servicesFor(ad: Ad): ProfileService[] {
  const coverage = ad.coverage || 'Cobertura por confirmar'
  return [
    ...CATEGORY_SERVICES[ad.category],
    {
      ...MODALITY_SERVICES[ad.modality],
      detail: `${MODALITY_SERVICES[ad.modality].detail} Modalidad: ${modalityLabel(ad.modality)}.`,
    },
    {
      title: 'Cita previa y trato discreto',
      detail: ad.availability || 'Disponibilidad con cita previa.',
    },
    {
      title: `Cobertura en ${ad.city}`,
      detail: coverage,
    },
  ]
}

export function vipMonthlyFor(plan: PlanId) {
  if (plan === 'diamante') return 85000
  if (plan === 'oro') return 55000
  return 35000
}

export function vipBundleFor(plan: PlanId) {
  return Math.round(vipMonthlyFor(plan) * 3 * 0.8)
}

function timeLabelFor(when: Date, now = Date.now()) {
  const hours = Math.max(1, Math.round((now - when.getTime()) / (60 * 60 * 1000)))
  if (hours < 24) return hours === 1 ? 'Hace 1 hora' : `Hace ${hours} horas`
  const days = Math.max(1, Math.round(hours / 24))
  return days === 1 ? 'Hace 1 día' : `Hace ${days} días`
}

function presenceFor(ad: Ad): ModelProfile['presence'] {
  const availability = (ad.availability || '').toLowerCase()
  if (availability.includes('hoy')) return 'Disponible hoy'
  return hash(ad.id) % 3 === 0 ? 'En línea' : 'Disponible hoy'
}

function lookFor(ad: Ad) {
  if (ad.id === 'demo-valentina') return LOOKS[0]
  if (ad.id === 'demo-sofia') return LOOKS[1]
  if (ad.id === 'demo-mariana') return LOOKS[2]
  return LOOKS[hash(ad.id) % LOOKS.length]
}

function portraitFor(ad: Ad): Cover {
  return lookFor(ad)[0]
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
  const look = lookFor(ad)
  const cover = portraitFor(ad)
  const count = 8 + (seed % 2)
  const created = Number.isFinite(ad.createdAt) ? ad.createdAt : Date.UTC(2026, 11, 12)
  const posts: ProfilePost[] = Array.from({ length: count }, (_, index) => {
    const shot = look[index % look.length]
    const src = shot.src
    const position = index === 0 ? cover.position : shot.position || pick(FRAMES, seed, index)
    const when = new Date(created - index * 36 * 60 * 60 * 1000)
    const exclusive = index >= 4
    return {
      id: `${ad.id}-post-${index + 1}`,
      src,
      position,
      caption: postCaption(ad, index),
      location: ad.coverage || ad.city,
      dateLabel: dateFormat.format(when),
      timeLabel: timeLabelFor(when),
      likes: 18 + ((seed + index * 13) % 140),
      comments: 2 + ((seed + index * 7) % 16),
      exclusive,
      photoCount: exclusive ? 3 + ((seed + index) % 4) : 1,
    }
  })

  const services = servicesFor(ad)
  const plan = planOf(ad)
  const exclusiveCount = posts.filter((item) => item.exclusive).length

  const face = look[1] ?? cover
  return {
    handle: handleFromName(ad.name || 'perfil'),
    cover: look === LOOKS[0] ? cover : face,
    banner:
      look === LOOKS[0]
        ? { src: cover.src, position: '58% 18%' }
        : look === LOOKS[1]
          ? { src: look[0].src, position: '50% 4%' }
          : { src: look[0].src, position: '72% 8%' },
    posts,
    services,
    photoCount: posts.length,
    exclusiveCount,
    presence: presenceFor(ad),
    vipMonthly: vipMonthlyFor(plan),
    vipBundle: vipBundleFor(plan),
  }
}
