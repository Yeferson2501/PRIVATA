import { useSearchParams } from 'react-router-dom'
import { AdCard } from '../components/AdCard'
import { Filters } from '../components/Filters'
import { useAds } from '../context/AdsContext'
import { applyFilters, filtersToParams, hasActiveFilters, parseFilters, priceInvalid } from '../lib/filter'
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
        <h1>Explorar anuncios</h1>
        <p className="lead">Filtra por palabra, categoría, ciudad, modalidad y precio. La lista cambia mientras escribes.</p>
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
          <div className="stack">
            {results.map((ad) => (
              <AdCard key={ad.id} ad={ad} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
