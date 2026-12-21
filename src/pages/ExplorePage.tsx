import { useSearchParams } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { Filters } from '../components/Filters'
import { useAds } from '../context/AdsContext'
import { applyFilters, filtersToParams, hasActiveFilters, parseFilters, priceInvalid } from '../lib/filter'
import { isPlan } from '../lib/format'
import { useTitle } from '../lib/title'
import type { Filters as FilterState } from '../types'

export function ExplorePage() {
  useTitle('Explorar')
  const { ads } = useAds()
  const [params, setParams] = useSearchParams()
  const filters = parseFilters(params)
  const invalid = priceInvalid(filters)
  const results = applyFilters(ads, filters)

  function onChange(patch: Partial<FilterState>) {
    const next = { ...filters, ...patch }
    setParams(filtersToParams(next), { replace: true })
  }

  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head">
          <h1>Explorar</h1>
          <p className="lead">Filtra por palabra, plan, categoría, ciudad, modalidad, tarifa y si está disponible hoy.</p>
        </header>
        <Filters
          filters={filters}
          invalidPrice={invalid}
          resultCount={results.length}
          canClear={hasActiveFilters(filters)}
          onChange={onChange}
          onClear={() => setParams(new URLSearchParams(), { replace: true })}
        />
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
