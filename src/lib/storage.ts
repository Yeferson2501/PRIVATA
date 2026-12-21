import type { Ad } from '../types'
import { isCategory, isCity, isContactKind, isModality, isPlan, isUnit } from './format'

const ADS_KEY = 'privata.user-ads.v1'
const AGE_KEY = 'privata.adult.v1'

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function sanitize(value: unknown): Ad | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const category = text(item.category, 32)
  const city = text(item.city, 40)
  const modality = text(item.modality, 32)
  const unit = text(item.unit, 16)
  const contactKind = text(item.contactKind, 16)
  const plan = text(item.plan, 16)
  const price = typeof item.price === 'number' ? item.price : Number.NaN
  const createdAt = typeof item.createdAt === 'number' ? item.createdAt : Number.NaN
  if (!isCategory(category) || !isCity(city) || !isModality(modality) || !isUnit(unit)) return null
  if (!isContactKind(contactKind) || !Number.isFinite(price) || !Number.isFinite(createdAt)) return null
  const name = text(item.name, 48)
  const title = text(item.title, 80)
  const description = text(item.description, 600)
  const contact = text(item.contact, 80)
  if (name.length < 2 || title.length < 8 || description.length < 40 || !contact) return null
  return {
    id: text(item.id, 80) || `ad-${createdAt}`,
    name,
    title,
    category,
    city,
    modality,
    price,
    unit,
    coverage: text(item.coverage, 90),
    availability: text(item.availability, 90),
    description,
    rating: 0,
    reviewCount: 0,
    contact,
    contactKind,
    plan: isPlan(plan) ? plan : 'plata',
    demo: false,
    owner: true,
    createdAt,
  }
}

export function readUserAds() {
  try {
    const raw = localStorage.getItem(ADS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.flatMap((item) => {
      const ad = sanitize(item)
      return ad ? [ad] : []
    })
  } catch {
    return []
  }
}

export function writeUserAds(ads: Ad[]) {
  try {
    localStorage.setItem(ADS_KEY, JSON.stringify(ads))
    return true
  } catch {
    return false
  }
}

export function hasAdultConsent() {
  try {
    return localStorage.getItem(AGE_KEY) === '1'
  } catch {
    return false
  }
}

export function grantAdultConsent() {
  try {
    localStorage.setItem(AGE_KEY, '1')
  } catch {
    // La sesión sigue abierta aunque el navegador bloquee el almacenamiento.
  }
}
