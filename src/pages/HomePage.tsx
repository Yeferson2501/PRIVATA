import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { HeroStage } from '../components/HeroStage'
import { SearchPill, type SearchDraft } from '../components/SearchPill'
import { useAds } from '../context/AdsContext'
import { applyFilters } from '../lib/filter'
import { planKicker, planLabel, planOf } from '../lib/format'
import { useTitle } from '../lib/title'
import { CITIES, PLANS, type Ad, type Filters, type PlanId } from '../types'

const EMPTY: SearchDraft = { city: '', category: '', min: null, max: null, today: false, q: '' }

/** Una fila completa en escritorio: Diamante 4, Oro 5, Plata 6. */
const PLAN_PREVIEW: Record<PlanId, number> = {
  diamante: 4,
  oro: 5,
  plata: 6,
}

const COLLAPSED: Record<PlanId, boolean> = {
  diamante: false,
  oro: false,
  plata: false,
}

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
  const [expanded, setExpanded] = useState<Record<PlanId, boolean>>(COLLAPSED)
  const revealTarget = useRef<PlanId | 'all' | null>(null)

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
  const expandablePlans = visiblePlans.filter((plan) => grouped[plan.id].length > PLAN_PREVIEW[plan.id])
  const allExpanded = expandablePlans.length > 0 && expandablePlans.every((plan) => expanded[plan.id])

  useEffect(() => {
    const target = revealTarget.current
    if (!target) return
    revealTarget.current = null
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = reduce ? 'auto' : 'smooth'
    if (target === 'all') {
      if (expanded.diamante || expanded.oro || expanded.plata) {
        const firstExtra = document.querySelector('#plan-grid-diamante .portrait:nth-child(5), #plan-grid-oro .portrait:nth-child(6), #plan-grid-plata .portrait:nth-child(7)')
        firstExtra?.scrollIntoView({ behavior, block: 'nearest' })
      } else {
        document.getElementById('anuncios')?.scrollIntoView({ behavior, block: 'start' })
      }
      return
    }
    if (expanded[target]) {
      const firstExtra = document.querySelector(
        `#plan-grid-${target} .portrait:nth-child(${PLAN_PREVIEW[target] + 1})`,
      )
      firstExtra?.scrollIntoView({ behavior, block: 'nearest' })
      return
    }
    document.getElementById(`plan-${target}`)?.scrollIntoView({ behavior, block: 'start' })
  }, [expanded])

  function submit() {
    setApplied(draft)
    setExpanded(COLLAPSED)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('anuncios')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  function togglePlan(plan: PlanId) {
    revealTarget.current = plan
    setExpanded((current) => ({ ...current, [plan]: !current[plan] }))
  }

  function toggleAll() {
    const next = !allExpanded
    revealTarget.current = 'all'
    setExpanded({ diamante: next, oro: next, plata: next })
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
          {expandablePlans.length > 0 ? (
            <button
              className="pill-link"
              type="button"
              aria-expanded={allExpanded}
              aria-controls={expandablePlans.map((plan) => `plan-grid-${plan.id}`).join(' ')}
              onClick={toggleAll}
            >
              {allExpanded ? 'Ver menos' : 'Ver todos'}
            </button>
          ) : null}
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
                setExpanded(COLLAPSED)
              }}
            >
              Limpiar búsqueda
            </button>
          </div>
        ) : (
          <div className="plan-stack">
            {visiblePlans.map((plan) => {
              const list = grouped[plan.id]
              const preview = PLAN_PREVIEW[plan.id]
              const canExpand = list.length > preview
              const isOpen = canExpand && expanded[plan.id]
              const visible = isOpen ? list : list.slice(0, preview)
              return (
                <section key={plan.id} className={`plan-block plan-${plan.id}`} aria-labelledby={`plan-${plan.id}`}>
                  <div className="section-head plan-head">
                    <div className="plan-copy">
                      <p className="plan-kicker">{planKicker(plan.id)}</p>
                      <h3 id={`plan-${plan.id}`}>{planLabel(plan.id)}</h3>
                    </div>
                    {canExpand ? (
                      <button
                        className="pill-link"
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`plan-grid-${plan.id}`}
                        onClick={() => togglePlan(plan.id)}
                      >
                        {isOpen ? 'Ver menos' : 'Ver todos'}
                      </button>
                    ) : null}
                  </div>
                  <div id={`plan-grid-${plan.id}`} className={isOpen ? 'plan-grid is-expanded' : 'plan-grid'}>
                    <AdGrid ads={visible} density={plan.id} />
                  </div>
                </section>
              )
            })}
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
