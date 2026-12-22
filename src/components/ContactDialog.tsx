import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { contactLabel } from '../lib/format'
import type { Ad } from '../types'
import { Icon } from './Icons'

export function ContactDialog({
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
