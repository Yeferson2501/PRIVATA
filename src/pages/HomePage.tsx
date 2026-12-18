import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { HeroStage } from '../components/HeroStage'
import { SearchPill, type SearchDraft } from '../components/SearchPill'
import { useAds } from '../context/AdsContext'
import { applyFilters, filtersToParams } from '../lib/filter'
import { useTitle } from '../lib/title'
import { CITIES, type Filters } from '../types'

const EMPTY: SearchDraft = { city: '', category: '', min: null, max: null, today: false, q: '' }

export function HomePage() {
  useTitle()
  const { ads } = useAds()
  const [paused, setPaused] = useState(false)
  const [draft, setDraft] = useState<SearchDraft>(EMPTY)
  const [applied, setApplied] = useState<SearchDraft | null>(null)

  const featured = useMemo(
    () =>
      ads
        .filter((ad) => ad.demo)
        .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
        .slice(0, 8),
    [ads],
  )

  const filters: Filters | null = applied
    ? {
        q: applied.q,
        category: applied.category,
        city: applied.city,
        modality: '',
        min: applied.min,
        max: applied.max,
        sort: 'calificacion',
        today: applied.today,
      }
    : null
  const results = filters ? applyFilters(ads, filters) : featured
  const params = filters ? filtersToParams(filters) : new URLSearchParams()

  function submit() {
    setApplied(draft)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('anuncios')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <>
      <section className="hero">
        <HeroStage paused={paused} />
        <div
          className="search-slot"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={(event) => {
            const next = event.relatedTarget
            if (next instanceof Node && event.currentTarget.contains(next)) return
            setPaused(false)
          }}
        >
          <SearchPill value={draft} onChange={setDraft} onSubmit={submit} />
        </div>
      </section>

      <section className="recommend" id="anuncios">
        <div className="section-head">
          <h2>{applied ? 'Resultados' : 'Anuncios recomendados'}</h2>
          <Link className="pill-link" to={params.size ? `/explorar?${params}` : '/explorar'}>
            Ver todos
          </Link>
        </div>
        {results.length === 0 ? (
          <div className="empty">
            <p>Ningún anuncio coincide con esa búsqueda.</p>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setDraft(EMPTY)
                setApplied(null)
              }}
            >
              Limpiar búsqueda
            </button>
          </div>
        ) : (
          <AdGrid ads={results} />
        )}
        <p className="note">Los perfiles marcados como demo son ficticios y no corresponden a personas reales.</p>
      </section>

      <section className="city-row" id="ciudades">
        <h2>Ciudades</h2>
        <ul>
          {CITIES.map((city) => (
            <li key={city}>
              <Link to={`/explorar?ciudad=${encodeURIComponent(city)}`}>{city}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="closing" id="discrecion">
        <div>
          <h2>Discreción, en la práctica</h2>
          <p>
            PRIVATA no pide cuenta ni intermedia el contacto. No hay verificación de identidad ni pagos dentro de la
            página. Lo que publiques se guarda en este navegador; si borras los datos del sitio, se borran tus anuncios.
          </p>
        </div>
        <Link className="btn btn-primary" to="/publicar">
          Publicar anuncio
        </Link>
      </section>
    </>
  )
}
