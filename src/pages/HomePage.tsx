import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { HeroStage } from '../components/HeroStage'
import { SearchPill, type SearchDraft } from '../components/SearchPill'
import { useAds } from '../context/AdsContext'
import { topQueue } from '../lib/boost'
import { applyFilters } from '../lib/filter'
import { planKicker, planLabel, planOf } from '../lib/format'
import { useTitle } from '../lib/title'
import { CITIES, PLANS, type Ad, type Filters, type PlanId } from '../types'

const EMPTY: SearchDraft = { city: '', category: '', min: null, max: null, today: false, q: '' }

type SectionId = PlanId | 'top'

/** Una fila completa en escritorio: En el Top y Diamante 4, Oro 5, Plata 6. */
const PLAN_PREVIEW: Record<SectionId, number> = {
  top: 4,
  diamante: 4,
  oro: 5,
  plata: 6,
}

const COLLAPSED: Record<SectionId, boolean> = {
  top: false,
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
  const [expanded, setExpanded] = useState<Record<SectionId, boolean>>(COLLAPSED)
  const [revealTarget, setRevealTarget] = useState<SectionId | 'all' | null>(null)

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
        tags: [],
        tagMode: 'todas',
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
  /** Boost activo: cola FIFO. El anuncio sigue en Diamante, Oro o Plata. */
  const topAds = useMemo(() => topQueue(results), [results])
  const visiblePlans = PLANS.filter((plan) => grouped[plan.id].length > 0)
  const expandableSections: SectionId[] = [
    ...(topAds.length > PLAN_PREVIEW.top ? (['top'] as const) : []),
    ...visiblePlans.filter((plan) => grouped[plan.id].length > PLAN_PREVIEW[plan.id]).map((plan) => plan.id),
  ]
  const allExpanded = expandableSections.length > 0 && expandableSections.every((section) => expanded[section])

  useEffect(() => {
    if (!revealTarget) return
    const target = revealTarget
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const behavior = reduce ? 'auto' : 'smooth'
    if (target === 'all') {
      if (expanded.top || expanded.diamante || expanded.oro || expanded.plata) {
        const firstExtra = document.querySelector(
          '#plan-grid-top .portrait:nth-child(5), #plan-grid-diamante .portrait:nth-child(5), #plan-grid-oro .portrait:nth-child(6), #plan-grid-plata .portrait:nth-child(7)',
        )
        firstExtra?.scrollIntoView({ behavior, block: 'nearest' })
      } else {
        document.getElementById('anuncios')?.scrollIntoView({ behavior, block: 'start' })
      }
      setRevealTarget(null)
      return
    }
    if (expanded[target]) {
      const firstExtra = document.querySelector(
        `#plan-grid-${target} .portrait:nth-child(${PLAN_PREVIEW[target] + 1})`,
      )
      firstExtra?.scrollIntoView({ behavior, block: 'nearest' })
      setRevealTarget(null)
      return
    }
    let inner = 0
    const frame = window.requestAnimationFrame(() => {
      inner = window.requestAnimationFrame(() => {
        const block = document.getElementById(`plan-block-${target}`)
        if (block) {
          const navH = document.querySelector('.header')?.getBoundingClientRect().height ?? 74
          const top = window.scrollY + block.getBoundingClientRect().top - navH - 8
          window.scrollTo({ top: Math.max(0, top), behavior })
        }
        setRevealTarget(null)
      })
    })
    return () => {
      window.cancelAnimationFrame(frame)
      window.cancelAnimationFrame(inner)
    }
  }, [expanded, revealTarget])

  function submit() {
    setApplied(draft)
    setExpanded(COLLAPSED)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById('anuncios')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }

  function toggleSection(section: SectionId) {
    setRevealTarget(section)
    setExpanded((current) => ({ ...current, [section]: !current[section] }))
  }

  function toggleAll() {
    const next = !allExpanded
    setRevealTarget('all')
    setExpanded({ top: next, diamante: next, oro: next, plata: next })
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
          {expandableSections.length > 0 ? (
            <button
              className="pill-link"
              type="button"
              aria-expanded={allExpanded}
              aria-controls={expandableSections.map((section) => `plan-grid-${section}`).join(' ')}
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
            {topAds.length > 0 ? (
              <PlanSection
                id="top"
                kicker="Boost activo"
                title="En el Top"
                list={topAds}
                preview={PLAN_PREVIEW.top}
                expanded={expanded.top}
                density="diamante"
                surface="top"
                onToggle={() => toggleSection('top')}
              />
            ) : null}
            {visiblePlans.map((plan) => (
              <PlanSection
                key={plan.id}
                id={plan.id}
                kicker={planKicker(plan.id)}
                title={planLabel(plan.id)}
                list={grouped[plan.id]}
                preview={PLAN_PREVIEW[plan.id]}
                expanded={expanded[plan.id]}
                density={plan.id}
                onToggle={() => toggleSection(plan.id)}
              />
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

function PlanSection({
  id,
  kicker,
  title,
  list,
  preview,
  expanded,
  density,
  surface,
  onToggle,
}: {
  id: SectionId
  kicker: string
  title: string
  list: Ad[]
  preview: number
  expanded: boolean
  density: PlanId
  surface?: 'top'
  onToggle: () => void
}) {
  const canExpand = list.length > preview
  const isOpen = canExpand && expanded
  const visible = isOpen ? list : list.slice(0, preview)
  return (
    <section className={`plan-block plan-${id}`} id={`plan-block-${id}`} aria-labelledby={`plan-${id}`}>
      <div className="section-head plan-head">
        <div className="plan-copy">
          <p className="plan-kicker">
            {id === 'top' ? (
              <>
                <span className="boost-live-dot" aria-hidden="true" />
                Boost activo · 30 min
              </>
            ) : (
              kicker
            )}
          </p>
          <h3 id={`plan-${id}`}>{title}</h3>
        </div>
        {canExpand ? (
          <button
            className="pill-link"
            type="button"
            aria-expanded={isOpen}
            aria-controls={`plan-grid-${id}`}
            onClick={onToggle}
          >
            {isOpen ? 'Ver menos' : 'Ver todos'}
          </button>
        ) : null}
      </div>
      <div id={`plan-grid-${id}`} className={isOpen ? 'plan-grid is-expanded' : 'plan-grid'}>
        <AdGrid ads={visible} density={density} surface={surface} />
      </div>
    </section>
  )
}
