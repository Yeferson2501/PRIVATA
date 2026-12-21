import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useFlight } from '../context/Flight'
import {
  categoryLabel,
  contactHref,
  contactLabel,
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
import { Icon } from './Icons'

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
            <h1 className="detail-name">{ad.name}</h1>
            <p className="detail-offer">{ad.title}</p>
            <p className="meta">
              {categoryLabel(ad.category)} · {ad.city} · {modalityLabel(ad.modality)} · {planLabel(planOf(ad))}
            </p>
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

function ContactDialog({
  ad,
  href,
  preview,
  titleId,
  onClose,
}: {
  ad: Ad
  href: string | null
  preview: boolean
  titleId: string
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [copied, setCopied] = useState<'idle' | 'done' | 'fail'>('idle')

  useEffect(() => {
    const root = ref.current
    const nodes = root ? [...root.querySelectorAll<HTMLElement>('button, a[href]')] : []
    nodes[0]?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose])

  async function copy() {
    try {
      await navigator.clipboard.writeText(ad.contact)
      setCopied('done')
    } catch {
      setCopied('fail')
    }
  }

  return createPortal(
    <div className="scrim" onMouseDown={onClose}>
      <div
        ref={ref}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-head">
          <h2 id={titleId}>{ad.demo ? 'Anuncio de demostración' : `Contactar a ${ad.name}`}</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Cerrar">
            <Icon name="close" />
          </button>
        </div>
        {ad.demo ? (
          <p>
            {ad.name} no es una persona real. Este botón no abre un chat, no escribe a nadie y no comparte tus datos.
          </p>
        ) : (
          <>
            <p>
              {contactLabel(ad.contactKind)}: <strong>{ad.contact}</strong>
            </p>
            {preview ? <p>Vista previa. El enlace queda activo cuando publiques el anuncio.</p> : null}
            {href && !preview ? (
              <a className="btn btn-primary" href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer">
                Abrir {contactLabel(ad.contactKind)}
              </a>
            ) : null}
            {href && preview ? <p className="meta">Enlace: {href}</p> : null}
            <button className="btn btn-ghost" type="button" onClick={() => void copy()}>
              {copied === 'done' ? 'Copiado' : 'Copiar contacto'}
            </button>
            {copied === 'fail' ? <p className="field-error">No se pudo copiar. Selecciona el contacto y cópialo a mano.</p> : null}
          </>
        )}
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          {ad.demo ? 'Entendido' : 'Cerrar'}
        </button>
      </div>
    </div>,
    document.body,
  )
}
