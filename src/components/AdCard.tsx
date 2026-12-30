import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFavorites } from '../context/Favorites'
import { useFlight } from '../context/Flight'
import { isTopBoosted } from '../lib/boost'
import { categoryLabel, cop, planLabel, planOf, ratingText } from '../lib/format'
import { ageFor, coverFor } from '../lib/media'
import { useReducedMotion } from '../lib/motion'
import type { Ad, PlanId } from '../types'
import { Icon } from './Icons'

function Stars({ value, size }: { value: number; size: number }) {
  const fill = Math.round(value)
  return (
    <span className="stars" aria-label={`${ratingText(value)} de 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index < fill ? 'star is-on' : 'star'}>
          <Icon name="star" size={size} filled={index < fill} />
        </span>
      ))}
    </span>
  )
}

const DENSITY: Record<PlanId, { star: number; pin: number; heart: number }> = {
  diamante: { star: 13, pin: 14, heart: 16 },
  oro: { star: 11, pin: 12, heart: 14 },
  plata: { star: 10, pin: 11, heart: 13 },
}

export function AdCard({
  ad,
  density,
  surface,
}: {
  ad: Ad
  density?: PlanId
  surface?: 'top'
}) {
  const navigate = useNavigate()
  const { start } = useFlight()
  const favorites = useFavorites()
  const reduce = useReducedMotion()
  const saved = favorites.has(ad.id)
  const cardRef = useRef<HTMLElement>(null)
  const photoRef = useRef<HTMLSpanElement>(null)
  const [shown, setShown] = useState(reduce)
  const [settled, setSettled] = useState(reduce)
  const [pop, setPop] = useState(false)
  const cover = coverFor(ad)
  const age = ageFor(ad.id)
  const plan = planOf(ad)
  const onTop = surface === 'top'
  const boosted = onTop && isTopBoosted(ad)
  const look = onTop ? 'top' : plan
  const scale = DENSITY[density ?? 'diamante']
  const compact = density === 'plata' || density === 'oro'
  const tag = ad.demo
    ? density === 'plata'
      ? `${age ? `${age} años` : '21+'} · Demo`
      : density === 'oro'
        ? `${age ? `${age} años` : '21+'} · ${categoryLabel(ad.category)}`
        : `${age ? `${age} años` : '21+'} · ${categoryLabel(ad.category)} · Demo`
    : compact
      ? 'Tu anuncio'
      : `${categoryLabel(ad.category)} · Tu anuncio`

  const line = `${age ? `${age} años` : ad.demo ? '21+' : 'Tu anuncio'} · ${ad.city}`

  useEffect(() => {
    if (reduce) {
      setShown(true)
      setSettled(true)
      return
    }
    const node = cardRef.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setShown(true)
        observer.disconnect()
      },
      { threshold: 0.22, rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [reduce])

  function open(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    if (reduce) return
    const node = photoRef.current
    if (!node) return
    event.preventDefault()
    start({ id: ad.id, src: cover.src, position: cover.position, from: node.getBoundingClientRect() })
    navigate(`/anuncio/${ad.id}`)
  }

  const className = [
    'portrait',
    density ? `portrait-${density}` : '',
    `portrait-look-${look}`,
    boosted ? 'is-boosted' : '',
    shown ? 'is-in' : '',
    settled ? 'is-settled' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <article
      className={className}
      ref={cardRef}
      onAnimationEnd={(event) => {
        if (event.animationName === 'card-in') setSettled(true)
      }}
    >
      <Link className="portrait-link" to={`/anuncio/${ad.id}`} onClick={open}>
        <span className="portrait-photo" ref={photoRef}>
          <img className="portrait-img" src={cover.src} alt="" style={{ objectPosition: cover.position }} />
        </span>
        <span className="price-pill">{cop(ad.price)}</span>
        <span className="card-badges">
          {boosted ? (
            <span className="badge-top" aria-label="Boost Top activo">
              TOP
            </span>
          ) : null}
          <span className={`badge-plan badge-plan-${plan}`}>{planLabel(plan)}</span>
        </span>
        <span className="portrait-shade" aria-hidden="true" />
        <span className="portrait-copy">
          <span className="portrait-name">{ad.name}</span>
          <span className="portrait-city">
            <Icon name="pin" size={scale.pin} />
            {ad.city}
          </span>
          <span className="portrait-tag">{tag}</span>
          {ad.reviewCount > 0 ? <Stars value={ad.rating} size={scale.star} /> : <span className="portrait-tag">Sin reseñas</span>}
          {ad.reviewCount > 0 ? (
            <span className="portrait-rating" aria-label={`${ratingText(ad.rating)} de 5`}>
              <Icon name="star" size={13} filled />
              {ratingText(ad.rating)}
            </span>
          ) : null}
          <span className="portrait-line">{line}</span>
        </span>
      </Link>
      <button
        type="button"
        className={['heart', saved ? 'is-on' : '', pop ? 'is-pop' : ''].filter(Boolean).join(' ')}
        aria-pressed={saved}
        aria-label={saved ? `Quitar a ${ad.name} de favoritos` : `Guardar a ${ad.name} en favoritos`}
        onClick={() => {
          favorites.toggle(ad.id)
          setPop(true)
        }}
        onAnimationEnd={(event) => {
          if (event.animationName === 'heart-pop') setPop(false)
        }}
      >
        <Icon name="heart" size={scale.heart} filled={saved} />
      </button>
    </article>
  )
}

export function AdGrid({
  ads,
  density,
  surface,
}: {
  ads: Ad[]
  density?: PlanId
  surface?: 'top'
}) {
  if (ads.length === 0) return null
  const gridClass = surface === 'top' ? 'ad-grid ad-grid-top' : density ? `ad-grid ad-grid-${density}` : 'ad-grid'
  return (
    <div className={gridClass}>
      {ads.map((ad) => (
        <AdCard key={ad.id} ad={ad} density={density} surface={surface} />
      ))}
    </div>
  )
}
