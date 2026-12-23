import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AdDetail } from '../components/AdDetail'
import { useAds } from '../context/AdsContext'
import { categoryLabel, contactError, cop, digitsOnly, isPlan, modalityLabel, planLabel, unitLabel } from '../lib/format'
import { useTitle } from '../lib/title'
import {
  CATEGORIES,
  CITIES,
  CONTACT_KINDS,
  MODALITIES,
  PLANS,
  UNITS,
  type Ad,
  type CategoryId,
  type City,
  type ContactKind,
  type ModalityId,
  type PlanId,
  type UnitId,
} from '../types'

type Draft = {
  name: string
  title: string
  category: string
  city: string
  modality: string
  price: string
  unit: UnitId
  coverage: string
  availability: string
  description: string
  contact: string
  contactKind: ContactKind
  plan: PlanId
  topBoost: boolean
}

const EMPTY: Draft = {
  name: '',
  title: '',
  category: '',
  city: '',
  modality: '',
  price: '',
  unit: 'hora',
  coverage: '',
  availability: '',
  description: '',
  contact: '',
  contactKind: 'whatsapp',
  plan: 'plata',
  topBoost: false,
}

const ORDER = ['name', 'title', 'category', 'city', 'modality', 'plan', 'price', 'coverage', 'availability', 'description', 'contact']

function validate(draft: Draft) {
  const errors: Record<string, string> = {}
  if (draft.name.trim().length < 2) errors.name = 'Escribe el nombre público, con al menos 2 caracteres.'
  if (draft.title.trim().length < 8) errors.title = 'Escribe un título de al menos 8 caracteres.'
  if (!draft.category) errors.category = 'Elige una categoría.'
  if (!draft.city) errors.city = 'Elige una ciudad.'
  if (!draft.modality) errors.modality = 'Elige una modalidad.'
  if (!isPlan(draft.plan)) errors.plan = 'Elige un plan.'
  const price = Number(digitsOnly(draft.price))
  if (!draft.price || price < 50000 || price > 5000000) {
    errors.price = 'Escribe una tarifa entre 50.000 y 5.000.000, solo con números.'
  }
  if (draft.coverage.trim().length < 3) errors.coverage = 'Indica la cobertura, por ejemplo una zona o toda la ciudad.'
  if (draft.availability.trim().length < 3) errors.availability = 'Indica días y horario, aunque sea con cita previa.'
  if (draft.description.trim().length < 40) errors.description = 'Cuéntalo en al menos 40 caracteres.'
  const contact = contactError(draft.contactKind, draft.contact)
  if (contact) errors.contact = contact
  return errors
}

function fromAd(ad: Ad): Draft {
  return {
    name: ad.name,
    title: ad.title,
    category: ad.category,
    city: ad.city,
    modality: ad.modality,
    price: String(ad.price),
    unit: ad.unit,
    coverage: ad.coverage,
    availability: ad.availability,
    description: ad.description,
    contact: ad.contact,
    contactKind: ad.contactKind,
    plan: isPlan(ad.plan) ? ad.plan : 'plata',
    topBoost: Boolean(ad.topBoost?.active),
  }
}

function toAd(draft: Draft, id: string, createdAt: number, boostedAt?: string, tags: string[] = []): Ad {
  return {
    id,
    name: draft.name.trim(),
    title: draft.title.trim(),
    category: draft.category as CategoryId,
    city: draft.city as City,
    modality: draft.modality as ModalityId,
    price: Number(digitsOnly(draft.price)),
    unit: draft.unit,
    coverage: draft.coverage.trim(),
    availability: draft.availability.trim(),
    description: draft.description.trim(),
    rating: 0,
    reviewCount: 0,
    contact: draft.contact.trim(),
    contactKind: draft.contactKind,
    plan: isPlan(draft.plan) ? draft.plan : 'plata',
    topBoost: draft.topBoost
      ? { active: true, boostedAt: boostedAt ?? new Date().toISOString() }
      : undefined,
    tags,
    demo: false,
    owner: true,
    createdAt,
  }
}

export function PublishPage() {
  const [params] = useSearchParams()
  const editId = params.get('editar') ?? ''
  return <PublishForm key={editId || 'nuevo'} editId={editId} />
}

function PublishForm({ editId }: { editId: string }) {
  const navigate = useNavigate()
  const { publish, userAds } = useAds()
  const existing = userAds.find((ad) => ad.owner && ad.id === editId) ?? null
  useTitle(existing ? 'Editar anuncio' : 'Publicar')
  const idRef = useRef(existing?.id ?? crypto.randomUUID())
  const createdRef = useRef(existing?.createdAt ?? 0)
  const boostedRef = useRef(existing?.topBoost?.boostedAt)
  const [draft, setDraft] = useState<Draft>(existing ? fromAd(existing) : EMPTY)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [phase, setPhase] = useState<'edit' | 'review'>('edit')

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function review(event: FormEvent) {
    event.preventDefault()
    const next = validate(draft)
    setErrors(next)
    const first = ORDER.find((key) => next[key])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    if (!createdRef.current) createdRef.current = Date.now()
    setPhase('review')
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  function confirm() {
    if (draft.topBoost && !boostedRef.current) boostedRef.current = new Date().toISOString()
    if (!draft.topBoost) boostedRef.current = undefined
    const ad = toAd(draft, idRef.current, createdRef.current || Date.now(), boostedRef.current, existing?.tags ?? [])
    publish(ad)
    navigate(`/anuncio/${ad.id}`)
  }

  const priceNumber = Number(digitsOnly(draft.price))
  const previewAd =
    phase === 'review'
      ? toAd(draft, idRef.current, createdRef.current || Date.now(), boostedRef.current, existing?.tags ?? [])
      : null

  if (editId && !existing) {
    return (
      <div className="page">
        <div className="wrap empty">
          <h1>No encontramos ese anuncio</h1>
          <p>Solo puedes editar anuncios publicados en este navegador.</p>
          <Link className="btn btn-primary" to="/mis-anuncios">
            Volver a tus anuncios
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="wrap">
        {phase === 'edit' ? (
          <div className="publish-layout">
            <form noValidate onSubmit={review}>
              <h1>{existing ? 'Edita tu anuncio' : 'Publica tu anuncio'}</h1>
              <p className="lead">
                {existing
                  ? 'Los cambios quedan en este navegador cuando confirmes la revisión.'
                  : 'Se guarda en este navegador. Revísalo antes de publicarlo y elimínalo cuando quieras.'}
              </p>
              {Object.keys(errors).length > 0 ? (
                <p className="form-error" role="alert">
                  Revisa los campos marcados antes de continuar.
                </p>
              ) : null}
              <Field id="name" label="Nombre público" error={errors.name}>
                <input id="name" maxLength={48} autoComplete="name" value={draft.name} aria-invalid={Boolean(errors.name)} onChange={(event) => update('name', event.target.value)} />
              </Field>
              <Field id="title" label="Título" error={errors.title}>
                <input id="title" maxLength={80} value={draft.title} aria-invalid={Boolean(errors.title)} onChange={(event) => update('title', event.target.value)} />
              </Field>
              <Field id="category" label="Categoría" error={errors.category}>
                <select id="category" value={draft.category} aria-invalid={Boolean(errors.category)} onChange={(event) => update('category', event.target.value)}>
                  <option value="">Elige</option>
                  {CATEGORIES.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </Field>
              <Field id="city" label="Ciudad" error={errors.city}>
                <select id="city" value={draft.city} aria-invalid={Boolean(errors.city)} onChange={(event) => update('city', event.target.value)}>
                  <option value="">Elige</option>
                  {CITIES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </Field>
              <Field id="modality" label="Modalidad" error={errors.modality}>
                <select id="modality" value={draft.modality} aria-invalid={Boolean(errors.modality)} onChange={(event) => update('modality', event.target.value)}>
                  <option value="">Elige</option>
                  {MODALITIES.map((item) => (
                    <option key={item.id} value={item.id}>{item.label}</option>
                  ))}
                </select>
              </Field>
              <Field id="plan" label="Plan" error={errors.plan}>
                <select id="plan" value={draft.plan} aria-invalid={Boolean(errors.plan)} onChange={(event) => update('plan', event.target.value as PlanId)}>
                  {PLANS.map((item) => (
                    <option key={item.id} value={item.id}>{item.label} · {item.kicker}</option>
                  ))}
                </select>
              </Field>
              <label className="field boost-option">
                <span>
                  <input
                    type="checkbox"
                    checked={draft.topBoost}
                    onChange={(event) => update('topBoost', event.target.checked)}
                  />{' '}
                  Boost Top (opcional)
                </span>
                <span className="meta">
                  Si lo activas, el anuncio entra a la cola En el Top y sigue en su plan. El orden es FIFO: el primero
                  en activarlo aparece primero.
                </span>
              </label>
              <div className="pair">
                <Field id="price" label="Tarifa (COP)" error={errors.price}>
                  <input id="price" inputMode="numeric" maxLength={7} placeholder="380000" value={draft.price} aria-invalid={Boolean(errors.price)} onChange={(event) => update('price', digitsOnly(event.target.value))} />
                </Field>
                <Field id="unit" label="Por">
                  <select id="unit" value={draft.unit} onChange={(event) => update('unit', event.target.value as UnitId)}>
                    {UNITS.map((item) => (
                      <option key={item.id} value={item.id}>{item.label}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <Field id="coverage" label="Cobertura" error={errors.coverage}>
                <input id="coverage" maxLength={90} value={draft.coverage} aria-invalid={Boolean(errors.coverage)} onChange={(event) => update('coverage', event.target.value)} />
              </Field>
              <Field id="availability" label="Disponibilidad" error={errors.availability}>
                <input id="availability" maxLength={90} value={draft.availability} aria-invalid={Boolean(errors.availability)} onChange={(event) => update('availability', event.target.value)} />
              </Field>
              <Field id="description" label="Descripción" error={errors.description}>
                <textarea id="description" maxLength={600} rows={6} value={draft.description} aria-invalid={Boolean(errors.description)} onChange={(event) => update('description', event.target.value)} />
                <span className="counter">{draft.description.trim().length}/600</span>
              </Field>
              <fieldset className="field">
                <legend>Contacto</legend>
                <div className="radios">
                  {CONTACT_KINDS.map((item) => (
                    <label key={item.id}>
                      <input type="radio" name="contactKind" checked={draft.contactKind === item.id} onChange={() => update('contactKind', item.id)} />
                      {item.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <Field id="contact" label={draft.contactKind === 'correo' ? 'Correo' : draft.contactKind === 'telegram' ? 'Usuario' : 'Número'} error={errors.contact}>
                <input id="contact" maxLength={80} autoComplete={draft.contactKind === 'correo' ? 'email' : 'tel'} value={draft.contact} aria-invalid={Boolean(errors.contact)} onChange={(event) => update('contact', event.target.value)} />
              </Field>
              <button className="btn btn-primary" type="submit">
                Revisar anuncio
              </button>
            </form>
            <aside className="preview-col" aria-live="polite">
              <p className="badge">Vista previa</p>
              <h2>{draft.name.trim() || 'Nombre público'}</h2>
              <p>{draft.title.trim() || 'Título del anuncio'}</p>
              <p className="meta">
                {(draft.category && categoryLabel(draft.category)) || 'Categoría'} · {draft.city || 'Ciudad'} ·{' '}
                {(draft.modality && modalityLabel(draft.modality)) || 'Modalidad'} · {planLabel(draft.plan)}
              </p>
              <p className="example-price">
                {priceNumber ? cop(priceNumber) : '$ —'} <span>/ {unitLabel(draft.unit)}</span>
              </p>
              <p>{draft.description.trim() || 'La descripción aparecerá aquí.'}</p>
            </aside>
          </div>
        ) : (
          <div className="publish-layout is-review">
            <div>
              <h1>Así se verá tu anuncio</h1>
              <p className="lead">
                {existing
                  ? 'Si confirmas, se actualiza la ficha de este navegador.'
                  : 'Si confirmas, queda en Explorar y en Mis anuncios de este navegador.'}
              </p>
              <div className="gate-actions">
                <button className="btn btn-primary" type="button" onClick={confirm}>
                  {existing ? 'Guardar cambios' : 'Publicar anuncio'}
                </button>
                <button className="btn btn-ghost" type="button" onClick={() => setPhase('edit')}>
                  Seguir editando
                </button>
              </div>
            </div>
            {previewAd ? <AdDetail ad={previewAd} preview /> : null}
          </div>
        )}
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      ) : null}
    </div>
  )
}
