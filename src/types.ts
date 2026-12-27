export const CATEGORIES = [
  { id: 'escorts', label: 'Escorts' },
  { id: 'gigolos', label: 'Gigólos' },
  { id: 'trans', label: 'Trans' },
  { id: 'masajes', label: 'Masajes' },
] as const

/** Categorías retiradas. Los anuncios guardados pasan a Escorts. */
export const RETIRED_CATEGORIES = ['acompanantes', 'modelos', 'influencers', 'vip'] as const

export const CITIES = [
  'Bogotá',
  'Medellín',
  'Cali',
  'Barranquilla',
  'Cartagena',
  'Bucaramanga',
] as const

export const MODALITIES = [
  { id: 'presencial', label: 'Presencial' },
  { id: 'domicilio', label: 'A domicilio' },
  { id: 'virtual', label: 'Virtual' },
  { id: 'hotel', label: 'En hotel' },
] as const

export const UNITS = [
  { id: 'hora', label: 'hora' },
  { id: 'noche', label: 'noche' },
  { id: 'evento', label: 'evento' },
] as const

export const CONTACT_KINDS = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'correo', label: 'Correo' },
] as const

export const SORTS = [
  { id: 'recientes', label: 'Más recientes' },
  { id: 'precio-asc', label: 'Menor precio' },
  { id: 'precio-desc', label: 'Mayor precio' },
  { id: 'calificacion', label: 'Mejor calificación' },
] as const

export const VIEWS = ['disponibles', 'cerca', 'nuevos'] as const

export const PLANS = [
  { id: 'diamante', label: 'Diamante', kicker: 'Mejor plan' },
  { id: 'oro', label: 'Oro', kicker: 'Segundo plan' },
  { id: 'plata', label: 'Plata', kicker: 'Gratuito' },
] as const

export type CategoryId = (typeof CATEGORIES)[number]['id']
export type City = (typeof CITIES)[number]
export type ModalityId = (typeof MODALITIES)[number]['id']
export type UnitId = (typeof UNITS)[number]['id']
export type ContactKind = (typeof CONTACT_KINDS)[number]['id']
export type SortId = (typeof SORTS)[number]['id']
export type PlanId = (typeof PLANS)[number]['id']
export type ViewId = (typeof VIEWS)[number]

export type Review = {
  author: string
  text: string
  score: number
}

/**
 * Boost de visibilidad. Si `active` es true, el anuncio entra a la cola
 * **En el Top** durante 30 minutos, sin salir de su plan (Diamante, Oro o Plata).
 * La cola es FIFO: se ordena por `boostedAt` ascendente — el primero en
 * activar el boost aparece primero y es el primero en salir.
 */
export type TopBoost = {
  active: boolean
  boostedAt: string
  position?: number
}

export type Ad = {
  id: string
  name: string
  title: string
  category: CategoryId
  city: City
  modality: ModalityId
  price: number
  unit: UnitId
  coverage: string
  availability: string
  description: string
  rating: number
  reviewCount: number
  review?: Review
  contact: string
  contactKind: ContactKind
  plan: PlanId
  topBoost?: TopBoost
  tags: string[]
  demo: boolean
  owner: boolean
  createdAt: number
}

export type Filters = {
  q: string
  category: string
  city: string
  modality: string
  plan: string
  min: number | null
  max: number | null
  sort: SortId
  tags: string[]
  tagMode: 'todas' | 'cualquiera'
  view: ViewId | ''
}
