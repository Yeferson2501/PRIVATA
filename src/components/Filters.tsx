import { useEffect, useState } from 'react'
import { CATEGORIES, CITIES, MODALITIES, PLANS, SORTS, type Filters as FilterState } from '../types'
import { countLabel } from '../lib/format'

export function Filters({
  filters,
  invalidPrice,
  resultCount,
  canClear,
  onChange,
  onClear,
}: {
  filters: FilterState
  invalidPrice: boolean
  resultCount: number
  canClear: boolean
  onChange: (patch: Partial<FilterState>) => void
  onClear: () => void
}) {
  const [query, setQuery] = useState(filters.q)
  useEffect(() => {
    setQuery(filters.q)
  }, [filters.q])

  return (
    <form
      className="filters"
      role="search"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="field search-field">
        <label htmlFor="q">Buscar</label>
        <input
          id="q"
          value={query}
          placeholder="Nombre, zona o palabra"
          autoComplete="off"
          onChange={(event) => {
            setQuery(event.target.value)
            onChange({ q: event.target.value })
          }}
        />
      </div>
      <div className="field">
        <span id="cat-label">Categoría</span>
        <div className="chips" role="group" aria-labelledby="cat-label">
          <button
            type="button"
            className={filters.category ? 'chip' : 'chip active'}
            aria-pressed={!filters.category}
            onClick={() => onChange({ category: '' })}
          >
            Todas
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              className={filters.category === category.id ? 'chip active' : 'chip'}
              aria-pressed={filters.category === category.id}
              onClick={() => onChange({ category: category.id })}
            >
              {category.label}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span id="plan-label">Plan</span>
        <div className="chips" role="group" aria-labelledby="plan-label">
          <button
            type="button"
            className={filters.plan ? 'chip' : 'chip active'}
            aria-pressed={!filters.plan}
            onClick={() => onChange({ plan: '' })}
          >
            Todos
          </button>
          {PLANS.map((plan) => (
            <button
              key={plan.id}
              type="button"
              className={filters.plan === plan.id ? 'chip active' : 'chip'}
              aria-pressed={filters.plan === plan.id}
              onClick={() => onChange({ plan: plan.id })}
            >
              {plan.label}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span id="hoy-label">Disponibilidad</span>
        <div className="chips" role="group" aria-labelledby="hoy-label">
          <button
            type="button"
            className={filters.today ? 'chip active' : 'chip'}
            aria-pressed={filters.today}
            onClick={() => onChange({ today: !filters.today })}
          >
            Disponible hoy
          </button>
        </div>
      </div>
      <div className="filter-grid">
        <div className="field">
          <label htmlFor="ciudad">Ciudad</label>
          <select id="ciudad" value={filters.city} onChange={(event) => onChange({ city: event.target.value })}>
            <option value="">Todas</option>
            {CITIES.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="modalidad">Modalidad</label>
          <select
            id="modalidad"
            value={filters.modality}
            onChange={(event) => onChange({ modality: event.target.value })}
          >
            <option value="">Todas</option>
            {MODALITIES.map((modality) => (
              <option key={modality.id} value={modality.id}>
                {modality.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="orden">Orden</label>
          <select
            id="orden"
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value as FilterState['sort'] })}
          >
            {SORTS.map((sort) => (
              <option key={sort.id} value={sort.id}>
                {sort.label}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="field price-field">
          <legend>Rango de precio</legend>
          <div className="pair">
            <label>
              Mínimo
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="180000"
                aria-invalid={invalidPrice}
                value={filters.min ?? ''}
                onChange={(event) => onChange({ min: event.target.value.replace(/\D/g, '') ? Number(event.target.value.replace(/\D/g, '')) : null })}
              />
            </label>
            <label>
              Máximo
              <input
                inputMode="numeric"
                autoComplete="off"
                placeholder="1500000"
                aria-invalid={invalidPrice}
                aria-describedby={invalidPrice ? 'precio-error' : undefined}
                value={filters.max ?? ''}
                onChange={(event) => onChange({ max: event.target.value.replace(/\D/g, '') ? Number(event.target.value.replace(/\D/g, '')) : null })}
              />
            </label>
          </div>
          <p className="meta">Pesos colombianos, como está publicada la tarifa (hora, noche o evento).</p>
          {invalidPrice ? (
            <p id="precio-error" className="field-error">
              El mínimo no puede superar el máximo. Ajusta el rango para filtrar por precio.
            </p>
          ) : null}
        </fieldset>
      </div>
      <div className="filter-bar">
        <p aria-live="polite">{countLabel(resultCount)}</p>
        {canClear ? (
          <button className="btn btn-ghost" type="button" onClick={onClear}>
            Limpiar filtros
          </button>
        ) : null}
      </div>
    </form>
  )
}
