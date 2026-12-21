import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { HeroStage } from '../components/HeroStage'
import { SearchPill, type SearchDraft } from '../components/SearchPill'
import { useAds } from '../context/AdsContext'
import { applyFilters, filtersToParams } from '../lib/filter'
import { planKicker, planLabel, planOf } from '../lib/format'
import { useTitle } from '../lib/title'
import { CITIES, PLANS, type Ad, type Filters, type PlanId } from '../types'

const EMPTY: SearchDraft = { city: '', category: '', min: null, max: null, today: false, q: '' }

function sortPlanAds(list: Ad[]) {
  return [...list].sort((a, b) => {
    if (a.owner !== b.owner) return a.owner ? -1 : 1
    return b.rating - a.rating || b.reviewCount - a.reviewCount || b.createdAt - a.createdAt
  })
}

export function HomePage() {
  useTitle()
  const { ads } = useAds()
  const [paused, setPaused] = useState(false)
  const [draft, setDraft] = useState<SearchDraft>(EMPTY)
  const [applied, setApplied] = useState<SearchDraft | null>(null)

  const catalog = useMemo(() => ads.filter((ad) => ad.demo || ad.owner), [ads])

  const filters: Filters | null = applied
    ? {
        q: applied.q,
        category: applied.category,
        city: applied.city,
        modality: '',
        plan: '',
        min: applied.min,
        max: applied.max,
        sort: 'calificacion',
        today: applied.today,
      }
    : null
  const results = filters ? applyFilters(catalog, filters) : catalog
  const params = filters ? filtersToParams(filters) : new URLSearchParams()
  const grouped = useMemo(() => {
    const buckets: Record<PlanId, Ad[]> = { diamante: [], oro: [], plata: [] }
    for (const ad of results) buckets[planOf(ad)].push(ad)
    return {
      diamante: sortPlanAds(buckets.diamante),
      oro: sortPlanAds(buckets.oro),
      plata: sortPlanAds(buckets.plata),
    }
  }, [results])
  const visiblePlans = PLANS.filter((plan) => grouped[plan.id].length > 0)

  function submit() {
    setApplied(draft)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('anuncios')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  function planLink(plan: PlanId) {
    const next = new URLSearchParams(params)
    next.set('plan', plan)
    return `/explorar?${next}`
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
          <h2>{applied ? 'Resultados' : 'Anuncios por plan'}</h2>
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
          <div className="plan-stack">
            {visiblePlans.map((plan) => (
              <section key={plan.id} className={`plan-block plan-${plan.id}`} aria-labelledby={`plan-${plan.id}`}>
                <div className="section-head plan-head">
                  <div className="plan-copy">
                    <p className="plan-kicker">{planKicker(plan.id)}</p>
                    <h3 id={`plan-${plan.id}`}>{planLabel(plan.id)}</h3>
                  </div>
                  <Link className="pill-link" to={planLink(plan.id)}>
                    Ver todos
                  </Link>
                </div>
                <AdGrid ads={grouped[plan.id]} density={plan.id} />
              </section>
            ))}
          </div>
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
