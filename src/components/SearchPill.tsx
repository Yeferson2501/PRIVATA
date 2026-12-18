import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { CATEGORIES, CITIES } from '../types'
import { categoryLabel } from '../lib/format'
import { Icon } from './Icons'

export type SearchDraft = {
  city: string
  category: string
  min: number | null
  max: number | null
  today: boolean
  q: string
}

const RANGES: { id: string; label: string; min: number | null; max: number | null }[] = [
  { id: 'any', label: 'Cualquier tarifa', min: null, max: null },
  { id: 'low', label: 'Hasta $300.000', min: null, max: 300000 },
  { id: 'mid', label: '$300.000 – $700.000', min: 300000, max: 700000 },
  { id: 'high', label: '$700.000 – $1.200.000', min: 700000, max: 1200000 },
  { id: 'top', label: 'Más de $1.200.000', min: 1200000, max: null },
]

type Panel = 'city' | 'category' | 'rate' | null

function sameRange(min: number | null, max: number | null, range: (typeof RANGES)[number]) {
  return range.min === min && range.max === max
}

function rateLabel(draft: SearchDraft) {
  const range = RANGES.find((item) => sameRange(draft.min, draft.max, item))
  const name = !range || range.id === 'any' ? 'Tarifa' : range.label
  if (draft.today && name === 'Tarifa') return 'Disponible hoy'
  if (draft.today) return `${name} · hoy`
  return name === 'Tarifa' ? 'Cualquiera' : name
}

export function SearchPill({
  value,
  onChange,
  onSubmit,
}: {
  value: SearchDraft
  onChange: (next: SearchDraft) => void
  onSubmit: () => void
}) {
  const [open, setOpen] = useState<Panel>(null)
  const rootRef = useRef<HTMLFormElement>(null)
  const listId = useId()

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(null)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(null)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  function submit(event: FormEvent) {
    event.preventDefault()
    setOpen(null)
    onSubmit()
  }

  return (
    <form className="search-pill" ref={rootRef} role="search" onSubmit={submit}>
      <div className={open === 'city' ? 'tile is-open' : 'tile'}>
        <button
          type="button"
          className="tile-btn"
          aria-expanded={open === 'city'}
          aria-controls={`${listId}-city`}
          onClick={() => setOpen((current) => (current === 'city' ? null : 'city'))}
        >
          <span className="tile-kicker">Ciudad</span>
          <span className="tile-value">{value.city || 'Todas'}</span>
        </button>
        {open === 'city' ? (
          <div className="popover" id={`${listId}-city`} role="listbox" aria-label="Ciudad">
            <button
              type="button"
              className={value.city ? 'pop-option' : 'pop-option is-selected'}
              role="option"
              aria-selected={!value.city}
              onClick={() => {
                onChange({ ...value, city: '' })
                setOpen(null)
              }}
            >
              Todas
            </button>
            {CITIES.map((city) => (
              <button
                key={city}
                type="button"
                className={value.city === city ? 'pop-option is-selected' : 'pop-option'}
                role="option"
                aria-selected={value.city === city}
                onClick={() => {
                  onChange({ ...value, city })
                  setOpen(null)
                }}
              >
                {city}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className={open === 'category' ? 'tile is-open' : 'tile'}>
        <button
          type="button"
          className="tile-btn"
          aria-expanded={open === 'category'}
          aria-controls={`${listId}-category`}
          onClick={() => setOpen((current) => (current === 'category' ? null : 'category'))}
        >
          <span className="tile-kicker">Categoría</span>
          <span className="tile-value">{value.category ? categoryLabel(value.category) : 'Todas'}</span>
        </button>
        {open === 'category' ? (
          <div className="popover" id={`${listId}-category`} role="listbox" aria-label="Categoría">
            <button
              type="button"
              className={value.category ? 'pop-option' : 'pop-option is-selected'}
              role="option"
              aria-selected={!value.category}
              onClick={() => {
                onChange({ ...value, category: '' })
                setOpen(null)
              }}
            >
              Todas
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                className={value.category === category.id ? 'pop-option is-selected' : 'pop-option'}
                role="option"
                aria-selected={value.category === category.id}
                onClick={() => {
                  onChange({ ...value, category: category.id })
                  setOpen(null)
                }}
              >
                {category.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className={open === 'rate' ? 'tile is-open' : 'tile'}>
        <button
          type="button"
          className="tile-btn"
          aria-expanded={open === 'rate'}
          aria-controls={`${listId}-rate`}
          onClick={() => setOpen((current) => (current === 'rate' ? null : 'rate'))}
        >
          <span className="tile-kicker">Tarifa / disponibilidad</span>
          <span className="tile-value">{rateLabel(value)}</span>
        </button>
        {open === 'rate' ? (
          <div className="popover" id={`${listId}-rate`}>
            {RANGES.map((range) => {
              const selected = sameRange(value.min, value.max, range)
              return (
                <button
                  key={range.id}
                  type="button"
                  className={selected ? 'pop-option is-selected' : 'pop-option'}
                  aria-pressed={selected}
                  onClick={() => onChange({ ...value, min: range.min, max: range.max })}
                >
                  {range.label}
                </button>
              )
            })}
            <button
              type="button"
              className={value.today ? 'pop-option is-selected' : 'pop-option'}
              aria-pressed={value.today}
              onClick={() => onChange({ ...value, today: !value.today })}
            >
              Disponible hoy
            </button>
          </div>
        ) : null}
      </div>

      <label className="tile tile-q">
        <span className="tile-kicker">Buscar</span>
        <input
          className="tile-input"
          value={value.q}
          placeholder="Nombre, zona…"
          autoComplete="off"
          onChange={(event) => onChange({ ...value, q: event.target.value })}
        />
      </label>

      <button className="search-go" type="submit" aria-label="Buscar anuncios">
        <Icon name="arrow" size={20} />
      </button>
    </form>
  )
}
