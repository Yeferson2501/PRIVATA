import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AdCard } from '../components/AdCard'
import { Icon } from '../components/Icons'
import { Manifesto } from '../components/Manifesto'
import { useAds } from '../context/AdsContext'
import { CITIES, CATEGORIES } from '../types'
import { asset, categoryLabel, cop, modalityLabel, unitLabel } from '../lib/format'
import { useTitle } from '../lib/title'

const TRUST = [
  'Solo mayores de 18 años',
  'Demostraciones marcadas',
  'Tus avisos quedan en este navegador',
  'Contacto directo, sin intermediario',
]

export function HomePage() {
  useTitle()
  const navigate = useNavigate()
  const { ads, userAds } = useAds()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const sample = ads.find((ad) => ad.id === 'demo-valentina')
  const featured = ads
    .filter((ad) => ad.demo)
    .sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    .slice(0, 4)

  function search(event: FormEvent) {
    event.preventDefault()
    const params = new URLSearchParams()
    if (city) params.set('ciudad', city)
    if (query.trim()) params.set('q', query.trim())
    navigate(params.size ? `/explorar?${params}` : '/explorar')
  }

  return (
    <>
      <section className="hero">
        <img
          className="hero-photo"
          src={asset('hero.jpg')}
          alt=""
          width={1542}
          height={1600}
          fetchPriority="high"
          decoding="async"
        />
        <img className="hero-peach" src={asset('melon.png')} alt="" width={491} height={512} />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-copy">
          <h1 className="hero-title">
            Encuentra tu
            <span className="accent">compañía ideal</span>
          </h1>
          <p className="hero-tagline">Belleza · Sensualidad · Placer</p>
          <p className="hero-script">En un solo lugar...</p>
          <form className="search-bar" onSubmit={search}>
            <label className="sr-only" htmlFor="hero-city">
              Ciudad
            </label>
            <select id="hero-city" value={city} onChange={(event) => setCity(event.target.value)}>
              <option value="">Todas</option>
              {CITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <span className="search-divider" aria-hidden="true" />
            <label className="sr-only" htmlFor="hero-q">
              ¿Qué buscas?
            </label>
            <input
              id="hero-q"
              value={query}
              placeholder="¿Qué buscas?"
              onChange={(event) => setQuery(event.target.value)}
            />
            <button className="btn btn-primary" type="submit">
              Buscar
            </button>
          </form>
          <ul className="trust-row">
            {TRUST.map((item) => (
              <li key={item}>
                <span className="trust-dot" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="hero-categories" id="categorias">
          <div className="cat-head">
            <h2>
              Explora por <span>categoría</span>
            </h2>
            <Link to="/explorar">Ver todas</Link>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((category) => (
              <Link key={category.id} className="cat-card" data-cat={category.id} to={`/explorar?categoria=${category.id}`}>
                <span>{category.label}</span>
                <span className="cat-go" aria-hidden="true">
                  <Icon name="chevron" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <div className="info-bar">
        <span>
          Est. <strong>2026</strong>
        </span>
        <span>Desliza</span>
        <span>Privacidad en detalle</span>
      </div>

      <section className="section">
        <div className="wrap">
          <h2>Una selección para empezar</h2>
          <p className="lead">Cuatro fichas de demostración. La tarifa, la ciudad y la modalidad están en la tarjeta.</p>
          <div className="stack">
            {featured.map((ad) => (
              <AdCard key={ad.id} ad={ad} />
            ))}
          </div>
          <p className="section-link">
            <Link to="/explorar">Ver el catálogo completo</Link>
          </p>
        </div>
      </section>

      {userAds.length > 0 ? (
        <section className="section tight">
          <div className="wrap">
            <h2>En este navegador</h2>
            <div className="stack">
              {userAds.slice(0, 3).map((ad) => (
                <AdCard key={ad.id} ad={ad} />
              ))}
            </div>
            <p className="section-link">
              <Link to="/mis-anuncios">Ver tus anuncios</Link>
            </p>
          </div>
        </section>
      ) : null}

      <section className="section manifesto-section" id="manifiesto">
        <div className="wrap">
          <Manifesto />
          <p className="manifesto-note">
            Los anuncios incluidos son de demostración y están marcados. Lo que publiques vive solo en este navegador.
          </p>
        </div>
      </section>

      {sample ? (
        <section className="section">
          <div className="wrap example">
            <div>
              <h2>Así se lee un anuncio</h2>
              <p className="lead">Una ficha de demostración, con la tarifa y las condiciones a la vista antes de contactar.</p>
              <Link className="btn btn-ghost" to={`/anuncio/${sample.id}`}>
                Ver la ficha completa
              </Link>
            </div>
            <div>
              <p className="badge badge-demo">Demostración</p>
              <p className="example-name">{sample.name}</p>
              <p className="meta">
                {categoryLabel(sample.category)} · {sample.city} · {modalityLabel(sample.modality)}
              </p>
              <p className="example-price">
                {cop(sample.price)} <span>/ {unitLabel(sample.unit)}</span>
              </p>
              <dl className="facts">
                <div>
                  <dt>Cobertura</dt>
                  <dd>{sample.coverage}</dd>
                </div>
                <div>
                  <dt>Disponibilidad</dt>
                  <dd>{sample.availability}</dd>
                </div>
              </dl>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section" id="ciudades">
        <div className="wrap">
          <h2>Ciudades</h2>
          <ul className="city-list">
            {CITIES.map((item) => (
              <li key={item}>
                <Link to={`/explorar?ciudad=${encodeURIComponent(item)}`}>{item}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" id="discrecion">
        <div className="wrap prose">
          <h2>Discreción, en la práctica</h2>
          <p>
            PRIVATA en esta versión no pide cuenta ni intermedia el contacto. Lo que escribes se guarda en este
            navegador y lo ve quien use el mismo dispositivo.
          </p>
          <p>
            Los anuncios de demostración son ficticios: describen compañía entre adultos y no corresponden a personas
            reales. Su botón de contacto no abre un chat.
          </p>
          <p>No hay verificación de identidad ni pagos dentro de la página. Si borras los datos del sitio, se borran tus anuncios.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap cta-band">
          <div>
            <h2>Publica el tuyo</h2>
            <p className="lead">Escribes la ficha, la revisas y queda en el catálogo de este navegador.</p>
          </div>
          <Link className="btn btn-primary" to="/publicar">
            Publica tu anuncio
          </Link>
        </div>
      </section>
    </>
  )
}
