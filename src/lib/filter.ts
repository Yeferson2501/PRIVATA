import type { Ad, Filters, SortId } from '../types'
import { isAvailableNow } from './availability'
import { categoryLabel, isCategory, isCity, isModality, isPlan, isView, planLabel, planOf } from './format'
import { adMatchesTags, clampSearchTags, parseTagMode, parseTagParam, tagHaystack } from './tags'

const SORTS = new Set<SortId>(['recientes', 'precio-asc', 'precio-desc', 'calificacion'])

export function parseMoney(value: string | null) {
  if (!value) return null
  const digits = value.replace(/\D/g, '')
  if (!digits) return null
  const number = Number(digits)
  return Number.isFinite(number) ? number : null
}

export function parseFilters(params: URLSearchParams): Filters {
  const sort = params.get('orden') ?? 'recientes'
  const category = params.get('categoria') ?? ''
  const city = params.get('ciudad') ?? ''
  const modality = params.get('modalidad') ?? ''
  const plan = params.get('plan') ?? ''
  const view = params.get('vista') ?? ''
  const parsedView = isView(view) ? view : ''
  return {
    q: params.get('q') ?? '',
    category: parsedView === 'cerca' ? 'escorts' : isCategory(category) ? category : '',
    city: isCity(city) ? city : '',
    modality: isModality(modality) ? modality : '',
    plan: isPlan(plan) ? plan : '',
    min: parseMoney(params.get('min')),
    max: parseMoney(params.get('max')),
    sort: parsedView === 'nuevos' ? 'recientes' : SORTS.has(sort as SortId) ? (sort as SortId) : 'recientes',
    tags: parseTagParam(params.get('etiquetas')),
    tagMode: parseTagMode(params.get('etiquetas-modo')),
    view: parsedView,
  }
}

export function filtersToParams(filters: Filters) {
  const params = new URLSearchParams()
  if (filters.q.trim()) params.set('q', filters.q)
  if (filters.category) params.set('categoria', filters.category)
  if (filters.city) params.set('ciudad', filters.city)
  if (filters.modality) params.set('modalidad', filters.modality)
  if (filters.plan) params.set('plan', filters.plan)
  if (filters.min != null) params.set('min', String(filters.min))
  if (filters.max != null) params.set('max', String(filters.max))
  if (filters.sort !== 'recientes') params.set('orden', filters.sort)
  if (filters.view) params.set('vista', filters.view)
  const tags = clampSearchTags(filters.tags)
  if (tags.length > 0) params.set('etiquetas', tags.join(','))
  if (tags.length > 0 && filters.tagMode === 'cualquiera') params.set('etiquetas-modo', 'cualquiera')
  return params
}

export function priceInvalid(filters: Filters) {
  return filters.min != null && filters.max != null && filters.min > filters.max
}

export function hasActiveFilters(filters: Filters) {
  return Boolean(
    filters.q.trim() ||
      filters.category ||
      filters.city ||
      filters.modality ||
      filters.plan ||
      filters.min != null ||
      filters.max != null ||
      filters.sort !== 'recientes' ||
      filters.tags.length > 0 ||
      Boolean(filters.view),
  )
}

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

export function applyFilters(ads: Ad[], filters: Filters) {
  const query = normalize(filters.q.trim())
  const min = priceInvalid(filters) ? null : filters.min
  const max = priceInvalid(filters) ? null : filters.max
  const tags = clampSearchTags(filters.tags)
  const list = ads.filter((ad) => {
    if (filters.category && ad.category !== filters.category) return false
    if (filters.city && ad.city !== filters.city) return false
    if (filters.modality && ad.modality !== filters.modality) return false
    if (filters.plan && planOf(ad) !== filters.plan) return false
    if (min != null && ad.price < min) return false
    if (max != null && ad.price > max) return false
    if (!adMatchesTags(ad, tags, filters.tagMode)) return false
    if (filters.view === 'disponibles' && !isAvailableNow(ad)) return false
    if (!query) return true
    const haystack = normalize(
      [
        ad.name,
        ad.title,
        ad.description,
        ad.city,
        ad.coverage,
        categoryLabel(ad.category),
        planLabel(planOf(ad)),
        tagHaystack(ad),
      ].join(' '),
    )
    return haystack.includes(query)
  })
  return list.sort((a, b) => {
    if (filters.sort === 'precio-asc') return a.price - b.price || b.createdAt - a.createdAt
    if (filters.sort === 'precio-desc') return b.price - a.price || b.createdAt - a.createdAt
    if (filters.sort === 'calificacion') return b.rating - a.rating || b.reviewCount - a.reviewCount
    return b.createdAt - a.createdAt
  })
}

export function emptyFilters(): Filters {
  return parseFilters(new URLSearchParams())
}
