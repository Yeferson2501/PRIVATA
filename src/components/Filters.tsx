import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, CITIES, MODALITIES, PLANS, SORTS, type Filters as FilterState } from '../types'
import { countLabel } from '../lib/format'
import {
  FEATURED_TAGS,
  TAG_LIMIT,
  clampSearchTags,
  remainingTagGroups,
  resolveTag,
  suggestTags,
  tagLabel,
} from '../lib/tags'

export function Filters({
  filters,
  invalidPrice,
  resultCount,
  canClear,
  onChange,
  onClear,
}: {
  filters: FilterState
  invalidPrice: boolean
  resultCount: number
  canClear: boolean
  onChange: (patch: Partial<FilterState>) => void
  onClear: () => void
}) {
  const [query, setQuery] = useState(filters.q)
  const [tagQuery, setTagQuery] = useState('')
  const [showMore, setShowMore] = useState(false)
  const selected = clampSearchTags(filters.tags)
  const atLimit = selected.length >= TAG_LIMIT
  const groups = useMemo(() => remainingTagGroups(FEATURED_TAGS), [])
  const suggestions = useMemo(() => suggestTags(tagQuery, selected), [tagQuery, selected])

  useEffect(() => {
    setQuery(filters.q)
  }, [filters.q])

  function setTags(next: string[], mode = filters.tagMode) {
    onChange({ tags: clampSearchTags(next), tagMode: mode })
  }

  function toggleTag(raw: string) {
    const id = resolveTag(raw)
    if (!id) return
    if (selected.includes(id)) {
      setTags(selected.filter((tag) => tag !== id))
      return
    }
    if (atLimit) return
    setTags([...selected, id])
    setTagQuery('')
  }

  function addFromSearch() {
    if (atLimit) return
    const exact = resolveTag(tagQuery)
    const next = exact ?? suggestions[0]?.id
    if (!next) return
    toggleTag(next)
  }

  return (
    <form
      className="filters"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="field search-field">
        <label htmlFor="q">Buscar</label>
        <input
          id="q"
          value={query}
          placeholder="Nombre, zona, etiqueta o palabra"
          autoComplete="off"
          onChange={(event) => {
            setQuery(event.target.value)
            onChange({ q: event.target.value })
          }}
        />
      </div>
      <div className="field">
        <span id="cat-label">Categoría</span>
        <div className="chips" role="group" aria-labelledby="cat-label">
          <button
            type="button"
            className={filters.category ? 'chip' : 'chip active'}
            aria-pressed={!filters.category}
            onClick={() => onChange({ category: '' })}
          >
            Todas
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={filters.category === category.id ? 'chip active' : 'chip'}
              aria-pressed={filters.category === category.id}
              onClick={() => onChange({ category: category.id })}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span id="plan-label">Plan</span>
        <div className="chips" role="group" aria-labelledby="plan-label">
          <button
            type="button"
            className={filters.plan ? 'chip' : 'chip active'}
            aria-pressed={!filters.plan}
            onClick={() => onChange({ plan: '' })}
          >
            Todos
          </button>
          {PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className={filters.plan === plan.id ? 'chip active' : 'chip'}
              aria-pressed={filters.plan === plan.id}
              onClick={() => onChange({ plan: plan.id })}
            >
              {plan.label}
            </button>
          ))}
        </div>
      </div>
      <div className="field tag-filter">
        <div className="tag-filter-head">
          <span id="tag-label">Etiquetas</span>
          <span className={atLimit ? 'tag-count is-limit' : 'tag-count'} aria-live="polite">
            {selected.length}/{TAG_LIMIT}
          </span>
        </div>
        <p id="tag-limit-note" className={atLimit ? 'field-error' : 'meta'}>
          {atLimit
            ? 'Llegaste al máximo de 5 etiquetas. Quita una para agregar otra.'
            : selected.length > 1 && filters.tagMode !== 'cualquiera'
              ? 'Se muestran anuncios que tienen todas las etiquetas marcadas.'
              : selected.length > 1
                ? 'Se muestran anuncios que tienen al menos una de las etiquetas marcadas.'
                : 'Puedes marcar hasta 5 etiquetas. Por defecto deben coincidir todas.'}
        </p>
        <label className="sr-only" htmlFor="buscar-etiqueta">
          Buscar etiqueta
        </label>
        <input
          id="buscar-etiqueta"
          className="tag-search"
          value={tagQuery}
          placeholder="Buscar etiqueta"
          autoComplete="off"
          disabled={atLimit}
          aria-labelledby="tag-label"
          aria-describedby="tag-limit-note"
          onChange={(event) => setTagQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              addFromSearch()
            }
          }}
        />
        {tagQuery.trim() && !atLimit ? (
          <div className="tag-suggest" role="listbox" aria-label="Sugerencias de etiquetas">
            {suggestions.length === 0 ? (
              <p className="meta">Ninguna etiqueta coincide con esa búsqueda.</p>
            ) : (
              suggestions.map((tag) => (
                <button
                  key={tag.id}
                  type="button"
                  className="chip"
                  role="option"
                  onClick={() => toggleTag(tag.id)}
                >
                  {tag.label}
                </button>
              ))
            )}
          </div>
        ) : null}
        <div className="chips" role="group" aria-labelledby="tag-label">
          {FEATURED_TAGS.map((tag) => {
            const on = selected.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                className={on ? 'chip active' : 'chip'}
                aria-pressed={on}
                disabled={!on && atLimit}
                onClick={() => toggleTag(tag)}
              >
                {tagLabel(tag)}
              </button>
            )
          })}
        </div>
        {showMore ? (
          <div className="tag-groups">
            {groups.map((group) => (
              <div className="tag-group" key={group.id}>
                <p className="tag-group-label">{group.label}</p>
                <div className="chips" role="group" aria-label={group.label}>
                  {group.tags.map((tag) => {
                    const on = selected.includes(tag.id)
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        className={on ? 'chip active' : 'chip'}
                        aria-pressed={on}
                        disabled={!on && atLimit}
                        onClick={() => toggleTag(tag.id)}
                      >
                        {tag.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        ) : null}
        <div className="tag-filter-actions">
          <button
            type="button"
            className="pill-link"
            aria-expanded={showMore}
            onClick={() => setShowMore((value) => !value)}
          >
            {showMore ? 'Ver menos' : 'Ver más'}
          </button>
          <button
            type="button"
            className={filters.tagMode === 'cualquiera' ? 'chip active' : 'chip'}
            aria-pressed={filters.tagMode === 'cualquiera'}
            onClick={() =>
              onChange({ tagMode: filters.tagMode === 'cualquiera' ? 'todas' : 'cualquiera' })
            }
          >
            Cualquiera
          </button>
        </div>
      </div>
      <div className="filter-grid">
        <div className="field">
          <label htmlFor="ciudad">Ciudad</label>
          <select id="ciudad" value={filters.city} onChange={(event) => onChange({ city: event.target.value })}>
            <option value="">Todas</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="modalidad">Modalidad</label>
          <select
            id="modalidad"
            value={filters.modality}
            onChange={(event) => onChange({ modality: event.target.value })}
          >
            <option value="">Todas</option>
            {MODALITIES.map((modality) => (
              <option key={modality.id} value={modality.id}>
                {modality.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="orden">Orden</label>
          <select
            id="orden"
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value as FilterState['sort'] })}
          >
            {SORTS.map((sort) => (
              <option key={sort.id} value={sort.id}>
                {sort.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="field price-field">
          <legend>Rango de precio</legend>
          <div className="pair">
            <label>
              Mínimo
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="180000"
                aria-invalid={invalidPrice}
                value={filters.min ?? ''}
                onChange={(event) => onChange({ min: event.target.value.replace(/\D/g, '') ? Number(event.target.value.replace(/\D/g, '')) : null })}
              />
            </label>
            <label>
              Máximo
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="1500000"
                aria-invalid={invalidPrice}
                value={filters.max ?? ''}
                onChange={(event) => onChange({ max: event.target.value.replace(/\D/g, '') ? Number(event.target.value.replace(/\D/g, '')) : null })}
              />
            </label>
          </div>
          <p className="meta">Pesos colombianos, como está publicada la tarifa (hora, noche o evento).</p>
          {invalidPrice ? (
            <p id="precio-error" className="field-error">
              El mínimo no puede superar el máximo. Ajusta el rango para filtrar por precio.
            </p>
          ) : null}
        </fieldset>
      </div>
      <div className="filter-bar">
        <p aria-live="polite">{countLabel(resultCount)}</p>
        {canClear ? (
          <button className="btn btn-ghost" type="button" onClick={onClear}>
            Limpiar filtros
          </button>
        ) : null}
      </div>
    </form>
  )
}
