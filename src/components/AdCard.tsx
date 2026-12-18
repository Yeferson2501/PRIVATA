import { Link } from 'react-router-dom'
import { categoryLabel, cop, modalityLabel, ratingText, unitLabel } from '../lib/format'
import type { Ad } from '../types'
import { Icon } from './Icons'

export function AdCard({ ad }: { ad: Ad }) {
  return (
    <article className="ad-card">
      <div>
        <h3>
          <Link className="ad-link" to={`/anuncio/${ad.id}`}>
            {ad.name}
          </Link>
        </h3>
        <p className="meta">
          {categoryLabel(ad.category)} · {ad.city} · {modalityLabel(ad.modality)}
        </p>
        <p className="ad-title">{ad.title}</p>
        <p className="ad-desc">{ad.description}</p>
      </div>
      <div className="ad-side">
        <p className="price">
          <strong>{cop(ad.price)}</strong>
          <span> / {unitLabel(ad.unit)}</span>
        </p>
        {ad.demo && ad.reviewCount > 0 ? (
          <p className="rating">
            <Icon name="star" size={14} />
            <span>
              {ratingText(ad.rating)} · {ad.reviewCount} reseñas de ejemplo
            </span>
          </p>
        ) : null}
        {ad.owner ? <p className="rating">Sin reseñas todavía</p> : null}
        <span className={ad.demo ? 'badge badge-demo' : 'badge'}>{ad.demo ? 'Demostración' : 'Tu anuncio'}</span>
      </div>
    </article>
  )
}
