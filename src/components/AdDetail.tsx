import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  categoryLabel,
  contactHref,
  contactLabel,
  cop,
  modalityLabel,
  ratingText,
  unitLabel,
} from '../lib/format'
import type { Ad } from '../types'
import { ConfirmDelete } from './ConfirmDelete'
import { Icon } from './Icons'

export function AdDetail({ ad, preview = false, onDelete }: { ad: Ad; preview?: boolean; onDelete?: () => void }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])
  const href = contactHref(ad)
  const titleId = useId()

  return (
    <article className="detail">
      <div className="detail-main">
        {preview ? null : (
          <Link className="back" to="/explorar">
            Volver a explorar
          </Link>
        )}
        <p className={ad.demo ? 'badge badge-demo' : 'badge'}>{ad.demo ? 'Demostración' : 'Tu anuncio'}</p>
        <h1>{ad.name}</h1>
        <p className="offer">{ad.title}</p>
        <p className="meta">
          {categoryLabel(ad.category)} · {ad.city} · {modalityLabel(ad.modality)}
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
            <p className="meta">
              Calificación de ejemplo {ratingText(ad.rating)} · {ad.reviewCount} reseñas
            </p>
          </figure>
        ) : (
          <p className="meta">Todavía no hay reseñas. En esta versión solo el catálogo de demostración trae una.</p>
        )}
        {ad.owner ? (
          <p className="meta">Guardado en este navegador. Si borras los datos del sitio, este anuncio desaparece.</p>
        ) : null}
      </div>
      <aside className="detail-side">
        <p className="price price-lg">
          <strong>{cop(ad.price)}</strong>
          <span> / {unitLabel(ad.unit)}</span>
        </p>
        <dl className="facts">
          <div>
            <dt>
              <Icon name="pin" size={16} /> Cobertura
            </dt>
            <dd>{ad.coverage}</dd>
          </div>
          <div>
            <dt>
              <Icon name="clock" size={16} /> Disponibilidad
            </dt>
            <dd>{ad.availability}</dd>
          </div>
        </dl>
        <button className="btn btn-primary" type="button" onClick={() => setOpen(true)}>
          Contactar
        </button>
        {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : null}
      </aside>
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
