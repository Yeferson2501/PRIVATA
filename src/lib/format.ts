import {
  CATEGORIES,
  CITIES,
  CONTACT_KINDS,
  MODALITIES,
  PLANS,
  RETIRED_CATEGORIES,
  UNITS,
  type Ad,
  type CategoryId,
  type City,
  type ContactKind,
  type ModalityId,
  type PlanId,
  type UnitId,
  type ViewId,
} from '../types'

const money = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
  currencyDisplay: 'narrowSymbol',
})

const ratingFormat = new Intl.NumberFormat('es-CO', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

export function cop(value: number) {
  return money.format(value)
}

export function ratingText(value: number) {
  return ratingFormat.format(value)
}

export function categoryLabel(id: string) {
  return CATEGORIES.find((item) => item.id === id)?.label ?? id
}

export function modalityLabel(id: string) {
  return MODALITIES.find((item) => item.id === id)?.label ?? id
}

export function unitLabel(id: string) {
  return UNITS.find((item) => item.id === id)?.label ?? id
}

export function contactLabel(id: string) {
  return CONTACT_KINDS.find((item) => item.id === id)?.label ?? id
}

export function planLabel(id: string) {
  return PLANS.find((item) => item.id === id)?.label ?? id
}

export function planKicker(id: string) {
  return PLANS.find((item) => item.id === id)?.kicker ?? ''
}

export function isCategory(id: string): id is CategoryId {
  return CATEGORIES.some((item) => item.id === id)
}

export function isRetiredCategory(id: string) {
  return (RETIRED_CATEGORIES as readonly string[]).includes(id)
}

/** Categorías vigentes se conservan. Las retiradas pasan a Escorts. */
export function migrateCategory(id: string): CategoryId | null {
  if (isCategory(id)) return id
  if (isRetiredCategory(id)) return 'escorts'
  return null
}

export function isCity(id: string): id is City {
  return (CITIES as readonly string[]).includes(id)
}

export function isModality(id: string): id is ModalityId {
  return MODALITIES.some((item) => item.id === id)
}

export function isUnit(id: string): id is UnitId {
  return UNITS.some((item) => item.id === id)
}

export function isContactKind(id: string): id is ContactKind {
  return CONTACT_KINDS.some((item) => item.id === id)
}

export function isPlan(id: string): id is PlanId {
  return PLANS.some((item) => item.id === id)
}

export function isView(id: string): id is ViewId {
  return id === 'disponibles' || id === 'cerca' || id === 'nuevos'
}

/** Anuncios antiguos sin plan quedan en Plata, el plan gratuito. */
export function planOf(ad: { plan?: string | null }): PlanId {
  return ad.plan && isPlan(ad.plan) ? ad.plan : 'plata'
}

export function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

export function contactError(kind: ContactKind, value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'Escribe un contacto para que puedan responderte.'
  if (kind === 'whatsapp') {
    const digits = digitsOnly(trimmed)
    const ok = digits.length === 10 || (digits.length >= 11 && digits.length <= 15)
    if (!ok) return 'Escribe un WhatsApp de 10 dígitos, o con indicativo. Ejemplo: 3000000000.'
    return null
  }
  if (kind === 'telegram') {
    if (!/^[A-Za-z0-9_]{5,32}$/.test(trimmed.replace(/^@/, ''))) {
      return 'Escribe un usuario de Telegram de 5 a 32 caracteres, sin espacios.'
    }
    return null
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Escribe un correo válido, como tu@correo.com.'
  return null
}

export function contactHref(ad: Pick<Ad, 'demo' | 'contact' | 'contactKind'>) {
  if (ad.demo || contactError(ad.contactKind, ad.contact)) return null
  if (ad.contactKind === 'whatsapp') {
    let digits = digitsOnly(ad.contact)
    if (digits.length === 10) digits = `57${digits}`
    return `https://wa.me/${digits}`
  }
  if (ad.contactKind === 'telegram') {
    return `https://t.me/${ad.contact.trim().replace(/^@/, '')}`
  }
  return `mailto:${ad.contact.trim()}`
}

/** Enlace directo solo si el anuncio es real y publicó ese canal. */
export function channelHref(
  ad: Pick<Ad, 'demo' | 'contact' | 'contactKind'>,
  channel: 'whatsapp' | 'telegram',
) {
  if (ad.contactKind !== channel) return null
  return contactHref(ad)
}

export function countLabel(total: number) {
  if (total === 0) return 'Ningún anuncio'
  if (total === 1) return '1 anuncio'
  return `${total} anuncios`
}
