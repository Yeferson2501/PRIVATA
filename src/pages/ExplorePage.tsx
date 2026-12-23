import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { Filters } from '../components/Filters'
import { TagChips } from '../components/TagChips'
import { useAds } from '../context/AdsContext'
import { applyFilters, filtersToParams, hasActiveFilters, parseFilters, priceInvalid } from '../lib/filter'
import { isPlan } from '../lib/format'
import { useTitle } from '../lib/title'
import type { Filters as FilterState } from '../types'

export function ExplorePage() {
  useTitle('Explorar')
  const { ads } = useAds()
  const [params, setParams] = useSearchParams()
  const parsed = parseFilters(params)
  const filters = { ...parsed, today: false }
  const invalid = priceInvalid(filters)
  const results = applyFilters(ads, filters)

  useEffect(() => {
    const raw = params.get('etiquetas') ?? ''
    const canonical = filters.tags.join(',')
    const hoy = params.get('hoy')
    if (!hoy && raw === canonical) return
    if (!hoy && !raw) return
    setParams(filtersToParams(filters), { replace: true })
  }, [filters.tags, params, setParams])

  function onChange(patch: Partial<FilterState>) {
    const next = { ...filters, ...patch, today: false }
    setParams(filtersToParams(next), { replace: true })
  }

  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head">
          <h1>Explorar</h1>
          <p className="lead">Filtra por palabra, plan, categoría, etiquetas, ciudad, modalidad y tarifa.</p>
        </header>
        <Filters
          filters={filters}
          invalidPrice={invalid}
          resultCount={results.length}
          canClear={hasActiveFilters(filters)}
          onChange={onChange}
          onClear={() => setParams(new URLSearchParams(), { replace: true })}
        />
        {filters.tags.length > 0 ? (
          <div className="active-tags">
            <p className="meta">Etiquetas activas</p>
            <TagChips
              tags={filters.tags}
              size="active"
              onRemove={(tag) => onChange({ tags: filters.tags.filter((item) => item !== tag) })}
            />
          </div>
        ) : null}
        {results.length === 0 ? (
          <div className="empty">
            <p>Ningún anuncio coincide con esa búsqueda.</p>
            <p className="meta">Prueba con otra palabra o limpia los filtros.</p>
          </div>
        ) : (
          <AdGrid ads={results} density={isPlan(filters.plan) ? filters.plan : undefined} />
        )}
      </div>
    </div>
  )
}
