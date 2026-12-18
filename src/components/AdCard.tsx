import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useFavorites } from '../context/Favorites'
import { useFlight } from '../context/Flight'
import { categoryLabel, cop, ratingText } from '../lib/format'
import { ageFor, coverFor } from '../lib/media'
import { useReducedMotion } from '../lib/motion'
import type { Ad } from '../types'
import { Icon } from './Icons'

function Stars({ value }: { value: number }) {
  const fill = Math.round(value)
  return (
    <span className="stars" aria-label={`${ratingText(value)} de 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index < fill ? 'star is-on' : 'star'}>
          <Icon name="star" size={13} filled={index < fill} />
        </span>
      ))}
    </span>
  )
}

export function AdCard({ ad }: { ad: Ad }) {
  const navigate = useNavigate()
  const { start } = useFlight()
  const favorites = useFavorites()
  const reduce = useReducedMotion()
  const saved = favorites.has(ad.id)
  const cardRef = useRef<HTMLElement>(null)
  const [shown, setShown] = useState(reduce)
  const [settled, setSettled] = useState(reduce)
  const [pop, setPop] = useState(false)
  const cover = coverFor(ad)
  const age = ageFor(ad.id)
  const tag = ad.demo
    ? `${age ? `${age} años` : '21+'} · ${categoryLabel(ad.category)} · Demo`
    : `${categoryLabel(ad.category)} · Tu anuncio`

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
    const node = cardRef.current
    if (!node) return
    event.preventDefault()
    start({ id: ad.id, src: cover.src, position: cover.position, from: node.getBoundingClientRect() })
    navigate(`/anuncio/${ad.id}`)
  }

  const className = ['portrait', shown ? 'is-in' : '', settled ? 'is-settled' : ''].filter(Boolean).join(' ')

  return (
    <article
      className={className}
      ref={cardRef}
      onAnimationEnd={(event) => {
        if (event.animationName === 'card-in') setSettled(true)
      }}
    >
      <Link className="portrait-link" to={`/anuncio/${ad.id}`} onClick={open}>
        <img className="portrait-img" src={cover.src} alt="" style={{ objectPosition: cover.position }} />
        <span className="price-pill">{cop(ad.price)}</span>
        <span className="portrait-shade" aria-hidden="true" />
        <span className="portrait-copy">
          <span className="portrait-name">{ad.name}</span>
          <span className="portrait-city">
            <Icon name="pin" size={14} />
            {ad.city}
          </span>
          <span className="portrait-tag">{tag}</span>
          {ad.reviewCount > 0 ? <Stars value={ad.rating} /> : <span className="portrait-tag">Sin reseñas</span>}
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
        <Icon name="heart" size={16} filled={saved} />
      </button>
    </article>
  )
}

export function AdGrid({ ads }: { ads: Ad[] }) {
  if (ads.length === 0) return null
  return (
    <div className="ad-grid">
      {ads.map((ad) => (
        <AdCard key={ad.id} ad={ad} />
      ))}
    </div>
  )
}
