import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { Filters } from '../components/Filters'
import { TagChips } from '../components/TagChips'
import { useAds } from '../context/AdsContext'
import { nearestCity } from '../lib/availability'
import { applyFilters, filtersToParams, hasActiveFilters, parseFilters, priceInvalid } from '../lib/filter'
import { isPlan } from '../lib/format'
import { useTitle } from '../lib/title'
import { CITIES, type Filters as FilterState } from '../types'

const VIEW_COPY = {
  disponibles: {
    title: 'Disponibles ahora',
    lead: 'Perfiles activos cuyo horario publicado cubre este momento en Colombia.',
  },
  cerca: {
    title: 'Escorts cerca de mí',
    lead: 'Elige una ciudad o usa tu ubicación para ver escorts en esa zona.',
  },
  nuevos: {
    title: 'Perfiles nuevos',
    lead: 'Anuncios ordenados por fecha de publicación, del más reciente al anterior.',
  },
} as const

export function ExplorePage() {
  const { ads } = useAds()
  const [params, setParams] = useSearchParams()
  const filters = parseFilters(params)
  const invalid = priceInvalid(filters)
  const results = applyFilters(ads, filters)
  const copy = filters.view ? VIEW_COPY[filters.view] : null
  const [locateState, setLocateState] = useState<'idle' | 'loading' | 'error'>('idle')

  useTitle(copy?.title ?? 'Explorar')

  useEffect(() => {
    const raw = params.get('etiquetas') ?? ''
    const canonical = filters.tags.join(',')
    const hoy = params.get('hoy')
    const vista = params.get('vista') ?? ''
    const canonicalVista = filters.view
    if (!hoy && raw === canonical && vista === canonicalVista) return
    if (!hoy && !raw && vista === canonicalVista) return
    setParams(filtersToParams(filters), { replace: true })
  }, [filters.tags, filters.view, params, setParams])

  function onChange(patch: Partial<FilterState>) {
    const next = { ...filters, ...patch }
    if (filters.view === 'cerca' && patch.category !== undefined && patch.category !== 'escorts') {
      next.view = ''
    }
    if (filters.view === 'nuevos' && patch.sort && patch.sort !== 'recientes') {
      next.view = ''
    }
    setParams(filtersToParams(next), { replace: true })
  }

  function locate() {
    if (!navigator.geolocation) {
      setLocateState('error')
      return
    }
    setLocateState('loading')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const city = nearestCity(position.coords.latitude, position.coords.longitude)
        setLocateState('idle')
        onChange({ city, category: 'escorts', view: 'cerca' })
      },
      () => setLocateState('error'),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 },
    )
  }

  return (
    <div className="page">
      <div className="wrap">
        <header className="page-head">
          <h1>{copy?.title ?? 'Explorar'}</h1>
          <p className="lead">
            {copy?.lead ?? 'Filtra por palabra, plan, categoría, etiquetas, ciudad, modalidad y tarifa.'}
          </p>
        </header>
        {filters.view === 'cerca' ? (
          <section className="nearby-panel" aria-labelledby="cerca-titulo">
            <div className="nearby-head">
              <div>
                <h2 id="cerca-titulo">Tu zona</h2>
                <p className="meta">
                  {filters.city
                    ? `Mostrando escorts en ${filters.city}.`
                    : 'PRIVATA cubre estas ciudades. Elige una o pide la más cercana.'}
                </p>
              </div>
              <button className="btn btn-ghost" type="button" onClick={locate} disabled={locateState === 'loading'}>
                {locateState === 'loading' ? 'Buscando ubicación…' : 'Usar mi ubicación'}
              </button>
            </div>
            {locateState === 'error' ? (
              <p className="field-error">No pudimos leer tu ubicación. Elige una ciudad de la lista.</p>
            ) : null}
            <div className="chips" role="group" aria-label="Ciudades">
              {CITIES.map((city) => (
                <button
                  key={city}
                  type="button"
                  className={filters.city === city ? 'chip active' : 'chip'}
                  aria-pressed={filters.city === city}
                  onClick={() => onChange({ city: filters.city === city ? '' : city, category: 'escorts', view: 'cerca' })}
                >
                  {city}
                </button>
              ))}
            </div>
          </section>
        ) : null}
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
            <p>
              {filters.view === 'disponibles'
                ? 'Ningún perfil publicado cubre este horario ahora.'
                : 'Ningún anuncio coincide con esa búsqueda.'}
            </p>
            <p className="meta">Prueba con otra palabra, otra ciudad o limpia los filtros.</p>
          </div>
        ) : (
          <AdGrid ads={results} density={isPlan(filters.plan) ? filters.plan : undefined} />
        )}
      </div>
    </div>
  )
}
