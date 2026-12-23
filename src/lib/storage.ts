import type { Ad, TopBoost } from '../types'
import { isCity, isContactKind, isModality, isPlan, isUnit, migrateCategory } from './format'
import { uniqueTags } from './tags'

const ADS_KEY = 'privata.user-ads.v1'
const AGE_KEY = 'privata.adult.v1'

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : ''
}

function tagsFrom(value: unknown) {
  if (!Array.isArray(value)) return []
  return uniqueTags(value.filter((item): item is string => typeof item === 'string'))
}

function sanitize(value: unknown): { ad: Ad; migrated: boolean } | null {
  if (!value || typeof value !== 'object') return null
  const item = value as Record<string, unknown>
  const rawCategory = text(item.category, 32)
  const category = migrateCategory(rawCategory)
  const city = text(item.city, 40)
  const modality = text(item.modality, 32)
  const unit = text(item.unit, 16)
  const contactKind = text(item.contactKind, 16)
  const plan = text(item.plan, 16)
  const price = typeof item.price === 'number' ? item.price : Number.NaN
  const createdAt = typeof item.createdAt === 'number' ? item.createdAt : Number.NaN
  const topBoost = boostOf(item.topBoost)
  if (!category || !isCity(city) || !isModality(modality) || !isUnit(unit)) return null
  if (!isContactKind(contactKind) || !Number.isFinite(price) || !Number.isFinite(createdAt)) return null
  const name = text(item.name, 48)
  const title = text(item.title, 80)
  const description = text(item.description, 600)
  const contact = text(item.contact, 80)
  if (name.length < 2 || title.length < 8 || description.length < 40 || !contact) return null
  const tags = tagsFrom(item.tags)
  const migrated = category !== rawCategory || !Array.isArray(item.tags)
  return {
    migrated,
    ad: {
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
      topBoost,
      tags,
      demo: false,
      owner: true,
      createdAt,
    },
  }
}

function boostOf(value: unknown): TopBoost | undefined {
  if (!value || typeof value !== 'object') return undefined
  const item = value as Record<string, unknown>
  const boostedAt = text(item.boostedAt, 40)
  if (item.active !== true || !boostedAt) return undefined
  const position = typeof item.position === 'number' && Number.isFinite(item.position) ? item.position : undefined
  return { active: true, boostedAt, position }
}

export function readUserAds() {
  try {
    const raw = localStorage.getItem(ADS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    let migrated = false
    const ads = parsed.flatMap((item) => {
      const next = sanitize(item)
      if (!next) return []
      if (next.migrated) migrated = true
      return [next.ad]
    })
    if (migrated) writeUserAds(ads)
    return ads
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
