export const TAG_LIMIT = 5

export const TAG_GROUPS = [
  {
    id: 'apariencia',
    label: 'Apariencia',
    tags: [
      { id: 'rubia', label: 'Rubia' },
      { id: 'morena', label: 'Morena' },
      { id: 'pelirroja', label: 'Pelirroja' },
      { id: 'castana', label: 'Castaña' },
      { id: 'cabello-largo', label: 'Cabello largo' },
      { id: 'cabello-corto', label: 'Cabello corto' },
      { id: 'alta', label: 'Alta' },
    ],
  },
  {
    id: 'estilo',
    label: 'Estilo',
    tags: [
      { id: 'gotica', label: 'Gótica' },
      { id: 'rosada', label: 'Rosada' },
      { id: 'cosplay', label: 'Cosplay' },
      { id: 'elegante', label: 'Elegante' },
      { id: 'casual', label: 'Casual' },
      { id: 'urbana', label: 'Urbana' },
      { id: 'clasica', label: 'Clásica' },
    ],
  },
  {
    id: 'experiencia',
    label: 'Experiencia',
    tags: [
      { id: 'cena', label: 'Cena' },
      { id: 'hotel', label: 'Hotel' },
      { id: 'virtual', label: 'Virtual' },
      { id: 'domicilio', label: 'Domicilio' },
      { id: 'evento', label: 'Evento' },
      { id: 'masaje', label: 'Masaje' },
    ],
  },
] as const

export type TagGroupId = (typeof TAG_GROUPS)[number]['id']
export type TagId = (typeof TAG_GROUPS)[number]['tags'][number]['id']
export type TagMode = 'todas' | 'cualquiera'

export type TagDef = {
  id: TagId
  label: string
  group: TagGroupId
}

/** Chips visibles bajo el buscador, según la organización aprobada. */
export const FEATURED_TAGS = ['rubia', 'gotica', 'rosada', 'cosplay'] as const satisfies readonly TagId[]

export const TAGS: TagDef[] = TAG_GROUPS.flatMap((group) =>
  group.tags.map((tag) => ({ id: tag.id, label: tag.label, group: group.id })),
)

const TAG_BY_ID = new Map(TAGS.map((tag) => [tag.id, tag]))

/** Minúsculas, sin tildes y con guiones, para comparar "Gotica" y "gótica". */
export function foldTag(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const TAG_BY_FOLD = new Map<string, TagId>()
for (const tag of TAGS) {
  TAG_BY_FOLD.set(foldTag(tag.id), tag.id)
  TAG_BY_FOLD.set(foldTag(tag.label), tag.id)
}

export function isTagId(value: string): value is TagId {
  return TAG_BY_ID.has(value as TagId)
}

export function resolveTag(value: string): TagId | null {
  const folded = foldTag(value)
  if (!folded) return null
  return TAG_BY_FOLD.get(folded) ?? null
}

export function tagLabel(id: string) {
  return TAG_BY_ID.get(id as TagId)?.label ?? id
}

export function uniqueTags(values: readonly string[]) {
  const seen = new Set<TagId>()
  const list: TagId[] = []
  for (const value of values) {
    const id = resolveTag(value)
    if (!id || seen.has(id)) continue
    seen.add(id)
    list.push(id)
  }
  return list
}

/** Recorta a 5 etiquetas, también cuando llegan por URL o por un enlace. */
export function clampSearchTags(values: readonly string[]) {
  return uniqueTags(values).slice(0, TAG_LIMIT)
}

export function parseTagParam(raw: string | null) {
  if (!raw) return []
  return clampSearchTags(raw.split(/[,\s]+/))
}

export function parseTagMode(raw: string | null): TagMode {
  return raw === 'cualquiera' ? 'cualquiera' : 'todas'
}

export function tagsOf(ad: { tags?: readonly string[] | null }) {
  return uniqueTags(ad.tags ?? [])
}

export function adHasTag(ad: { tags?: readonly string[] | null }, tag: string) {
  const id = resolveTag(tag)
  if (!id) return false
  return tagsOf(ad).includes(id)
}

export function adMatchesTags(
  ad: { tags?: readonly string[] | null },
  selected: readonly string[],
  mode: TagMode,
) {
  const wanted = clampSearchTags(selected)
  if (wanted.length === 0) return true
  const owned = new Set(tagsOf(ad))
  if (mode === 'cualquiera') return wanted.some((tag) => owned.has(tag))
  return wanted.every((tag) => owned.has(tag))
}

export function tagHaystack(ad: { tags?: readonly string[] | null }) {
  return tagsOf(ad)
    .map((id) => `${id} ${tagLabel(id)}`)
    .join(' ')
}

export function suggestTags(query: string, exclude: readonly string[] = []) {
  const folded = foldTag(query)
  if (!folded) return []
  const blocked = new Set(clampSearchTags(exclude))
  return TAGS.filter((tag) => {
    if (blocked.has(tag.id)) return false
    return foldTag(tag.id).includes(folded) || foldTag(tag.label).includes(folded)
  })
}

export function remainingTagGroups(featured: readonly string[] = FEATURED_TAGS) {
  const shown = new Set(featured)
  return TAG_GROUPS.map((group) => ({
    id: group.id,
    label: group.label,
    tags: group.tags.filter((tag) => !shown.has(tag.id)),
  })).filter((group) => group.tags.length > 0)
}

export function exploreTagHref(tag: string) {
  const id = resolveTag(tag)
  if (!id) return '/explorar'
  return `/explorar?etiquetas=${encodeURIComponent(id)}`
}
