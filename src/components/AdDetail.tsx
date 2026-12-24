import { useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useFlight } from '../context/Flight'
import { adsReturnPath } from '../lib/adsReturn'
import {
  categoryLabel,
  contactHref,
  cop,
  modalityLabel,
  planLabel,
  planOf,
  ratingText,
  unitLabel,
} from '../lib/format'
import { isTopBoosted } from '../lib/boost'
import { coverFor } from '../lib/media'
import type { Ad } from '../types'
import { AdGrid } from './AdCard'
import { ConfirmDelete } from './ConfirmDelete'
import { ContactDialog } from './ContactDialog'
import { Icon } from './Icons'
import { TagChips } from './TagChips'

export function AdDetail({
  ad,
  preview = false,
  onDelete,
  related = [],
}: {
  ad: Ad
  preview?: boolean
  onDelete?: () => void
  related?: Ad[]
}) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const href = contactHref(ad)
  const titleId = useId()
  const frameRef = useRef<HTMLDivElement>(null)
  const { flight, land } = useFlight()
  const cover = coverFor(ad)
  const flying = !preview && flight?.id === ad.id
  const closeTo = preview ? '/explorar' : adsReturnPath()

  useLayoutEffect(() => {
    if (preview || !flight || flight.id !== ad.id || flight.to) return
    window.scrollTo(0, 0)
    const node = frameRef.current
    if (!node) return
    land(node.getBoundingClientRect())
  }, [ad.id, flight, land, preview])

  const facts = [
    ['Categoría', categoryLabel(ad.category)],
    ['Ciudad', ad.city],
    ['Modalidad', modalityLabel(ad.modality)],
    ['Plan', planLabel(planOf(ad))],
    ...(isTopBoosted(ad) ? ([['Boost', 'En el Top · cola FIFO']] as [string, string][]) : []),
    ['Cobertura', ad.coverage],
    ['Disponibilidad', ad.availability],
    ['Calificación', ad.reviewCount > 0 ? `${ratingText(ad.rating)} · ${ad.reviewCount}` : 'Sin reseñas'],
  ]

  return (
    <article className={preview ? 'detail is-preview' : 'detail'}>
      {preview ? null : (
        <div className="detail-band">
          <div className="detail-toolbar">
            <Link className="detail-back" to={closeTo} aria-label="Cerrar anuncio y volver a los anuncios">
              ← Cerrar anuncio
            </Link>
            <nav className="crumbs" aria-label="Ruta">
              <Link to="/">Inicio</Link>
              <span aria-hidden="true">›</span>
              <Link to="/explorar">Explorar</Link>
              <span aria-hidden="true">›</span>
              <Link to={`/explorar?categoria=${ad.category}`}>{categoryLabel(ad.category)}</Link>
              <span aria-hidden="true">›</span>
              <span aria-current="page">{ad.name}</span>
            </nav>
          </div>
        </div>
      )}
      <div className="detail-body">
        <div className="detail-grid">
          <div className="detail-photo" ref={frameRef}>
            <img
              src={cover.src}
              alt=""
              style={{ objectPosition: cover.position, opacity: flying ? 0 : 1 }}
            />
          </div>
          <div className="detail-copy">
            <p className="detail-badges">
              <span className={ad.demo ? 'badge badge-demo' : 'badge'}>{ad.demo ? 'Demostración' : 'Tu anuncio'}</span>
              {isTopBoosted(ad) ? <span className="badge-top">TOP</span> : null}
              <span className={`badge-plan badge-plan-${planOf(ad)}`}>{planLabel(planOf(ad))}</span>
            </p>
            <div className="detail-name-row">
              <h1 className="detail-name">{ad.name}</h1>
              {preview ? null : (
                <Link className="btn-ver-perfil" to={`/perfil/${ad.id}`} aria-label={`Ver perfil de ${ad.name}`}>
                  <Icon name="user" size={16} />
                  Ver perfil
                </Link>
              )}
            </div>
            <p className="detail-offer">{ad.title}</p>
            <p className="meta">
              {categoryLabel(ad.category)} · {ad.city} · {modalityLabel(ad.modality)} · {planLabel(planOf(ad))}
            </p>
            <TagChips tags={ad.tags} />
            <div className="prose">
              {ad.description.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>
            {ad.review ? (
              <figure className="review">
                <figcaption>
                  Reseña de ejemplo · {ratingText(ad.review.score)} de 5 · {ad.review.author}
                </figcaption>
                <blockquote>{ad.review.text}</blockquote>
              </figure>
            ) : (
              <p className="meta">Todavía no hay reseñas. En esta versión solo el catálogo de demostración trae una.</p>
            )}
            <div className="contact-card">
              <p className="contact-price">
                {cop(ad.price)} <span>/ {unitLabel(ad.unit)}</span>
              </p>
              <button className="cta-contact" type="button" onClick={() => setOpen(true)}>
                Contactar
              </button>
              {ad.demo ? (
                <p className="meta">Perfil ficticio. Este botón no abre un chat ni comparte tus datos.</p>
              ) : (
                <p className="meta">Guardado en este navegador. Si borras los datos del sitio, este anuncio desaparece.</p>
              )}
              {ad.owner && !preview ? (
                <div className="owner-actions">
                  <Link className="btn btn-ghost" to={`/publicar?editar=${ad.id}`}>
                    Editar
                  </Link>
                  {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : null}
                </div>
              ) : null}
            </div>
            <dl className="attrs">
              {facts.map(([label, value]) => (
                <div className="attr" key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        {!preview && related.length > 0 ? (
          <section className="similar">
            <div className="section-head">
              <h2>Anuncios similares</h2>
            </div>
            <AdGrid ads={related} />
          </section>
        ) : null}
      </div>
      {open ? <ContactDialog ad={ad} href={href} preview={preview} titleId={titleId} onClose={close} /> : null}
    </article>
  )
}
