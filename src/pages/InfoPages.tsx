import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BLOG_POSTS, postBySlug } from '../data/blog'
import { useTitle } from '../lib/title'
import { CATEGORIES, CITIES } from '../types'

const REPORT_KEY = 'privata.reports.v1'

function InfoShell({
  title,
  lead,
  children,
}: {
  title: string
  lead: string
  children: ReactNode
}) {
  useTitle(title)
  return (
    <div className="page">
      <div className="wrap info-page">
        <header className="page-head">
          <h1>{title}</h1>
          <p className="lead">{lead}</p>
        </header>
        {children}
      </div>
    </div>
  )
}

export function AboutPage() {
  return (
    <InfoShell
      title="Sobre PRIVATA"
      lead="Un espacio nocturno, en español, para explorar anuncios de compañía entre adultos en Colombia."
    >
      <div className="info-copy">
        <p>
          PRIVATA reúne perfiles por ciudad, categoría y plan. Esta versión está orientada a quien llega a mirar,
          comparar y abrir un anuncio. La vista de quien publica sus servicios se ajustará después.
        </p>
        <p>
          Entras solo si tienes 18 años o más. Los anuncios de demostración son ficticios y no abren un chat con
          nadie. Lo que publiques en este navegador se guarda en el dispositivo, no en un servidor.
        </p>
        <p>
          El sitio prioriza discreción: no pedimos una cuenta para explorar, y el contacto de un anuncio real solo
          se abre si esa persona publicó WhatsApp, Telegram o correo.
        </p>
        <div className="info-actions">
          <Link className="btn btn-primary" to="/explorar">
            Ir a Explorar
          </Link>
          <Link className="btn btn-ghost" to="/blog">
            Lee nuestro Blog
          </Link>
        </div>
      </div>
    </InfoShell>
  )
}

export function TermsPage() {
  return (
    <InfoShell title="Términos de Uso" lead="Condiciones para usar PRIVATA en esta versión de demostración.">
      <div className="info-copy">
        <h2>Mayoría de edad</h2>
        <p>PRIVATA es solo para mayores de 18 años. Si no cumples esa edad, no uses el sitio.</p>
        <h2>Contenido</h2>
        <p>
          Los anuncios de demostración son ficticios. Un anuncio publicado en este navegador es responsabilidad de
          quien lo escribe. No se permite contenido de menores, material no consentido, estafas ni datos de
          terceros.
        </p>
        <h2>Uso del sitio</h2>
        <p>
          Puedes explorar, filtrar y abrir fichas. Publicar, editar o borrar un anuncio propio afecta solo a este
          navegador. No hay cobro real, suscripción cobrada ni chat operado por PRIVATA en esta versión.
        </p>
        <h2>Reportes</h2>
        <p>
          Denunciar contenido guarda el aviso en este dispositivo para probar el flujo. No sustituye una denuncia
          ante las autoridades.
        </p>
        <h2>Cambios</h2>
        <p>Estos términos pueden actualizarse cuando cambie el producto. El uso continuado implica que los leíste.</p>
      </div>
    </InfoShell>
  )
}

export function PrivacyPage() {
  return (
    <InfoShell
      title="Política de Privacidad"
      lead="Qué se guarda en esta versión y qué no sale de tu navegador."
    >
      <div className="info-copy">
        <h2>Datos en el dispositivo</h2>
        <p>
          Los anuncios propios, favoritos, desbloqueos de demostración y reportes de contenido se guardan en el
          almacenamiento local de este navegador. No hay una cuenta ni un servidor de perfiles en esta versión.
        </p>
        <h2>Ubicación</h2>
        <p>
          Escorts cerca de mí puede pedir la ubicación del navegador para elegir la ciudad más cercana de la lista.
          Esa coordenada se usa en el momento y no se envía a PRIVATA.
        </p>
        <h2>Mayoría de edad</h2>
        <p>
          La confirmación de 18 años vale solo para la carga actual de la página. Al recargar se vuelve a pedir.
        </p>
        <h2>Contacto de anuncios</h2>
        <p>
          Si un anuncio real publica WhatsApp, Telegram o correo, el botón abre ese canal. PRIVATA no lee esos
          mensajes.
        </p>
        <h2>Tus opciones</h2>
        <p>
          Puedes borrar los datos del sitio desde la configuración del navegador. Eso elimina anuncios propios,
          favoritos y reportes guardados aquí.
        </p>
      </div>
    </InfoShell>
  )
}

export function SitemapPage() {
  return (
    <InfoShell title="Mapa del Sitio" lead="Secciones actuales de PRIVATA para recorrer el sitio con claridad.">
      <div className="sitemap-grid">
        <section>
          <h2>Explorar</h2>
          <ul>
            <li>
              <Link to="/">Inicio</Link>
            </li>
            <li>
              <Link to="/explorar">Todas las categorías</Link>
            </li>
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link to={`/explorar?categoria=${category.id}`}>{category.label}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Herramientas</h2>
          <ul>
            <li>
              <Link to="/explorar?vista=disponibles">Disponibles ahora</Link>
            </li>
            <li>
              <Link to="/explorar?vista=cerca&categoria=escorts">Escorts cerca de mí</Link>
            </li>
            <li>
              <Link to="/explorar?vista=nuevos">Perfiles nuevos</Link>
            </li>
          </ul>
        </section>
        <section>
          <h2>Ciudades</h2>
          <ul>
            {CITIES.map((city) => (
              <li key={city}>
                <Link to={`/explorar?ciudad=${encodeURIComponent(city)}`}>{city}</Link>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2>Otros</h2>
          <ul>
            <li>
              <Link to="/denunciar">Denunciar contenido</Link>
            </li>
            <li>
              <Link to="/sobre">Sobre PRIVATA</Link>
            </li>
            <li>
              <Link to="/blog">Lee nuestro Blog</Link>
            </li>
            <li>
              <Link to="/terminos">Términos de Uso</Link>
            </li>
            <li>
              <Link to="/privacidad">Política de Privacidad</Link>
            </li>
            <li>
              <Link to="/publicar">Publicar</Link>
            </li>
            <li>
              <Link to="/mis-anuncios">Mis anuncios</Link>
            </li>
          </ul>
        </section>
      </div>
    </InfoShell>
  )
}

export function BlogPage() {
  return (
    <InfoShell title="Lee nuestro Blog" lead="Notas cortas para explorar con más contexto y discreción.">
      <div className="blog-list">
        {BLOG_POSTS.map((post) => (
          <article key={post.slug} className="blog-card">
            <p className="meta">{post.date}</p>
            <h2>
              <Link to={`/blog/${post.slug}`}>{post.title}</Link>
            </h2>
            <p>{post.excerpt}</p>
            <Link className="pill-link" to={`/blog/${post.slug}`}>
              Leer nota
            </Link>
          </article>
        ))}
      </div>
    </InfoShell>
  )
}

export function BlogPostPage() {
  const { slug } = useParams()
  const post = slug ? postBySlug(slug) : undefined
  useTitle(post?.title ?? 'Nota no encontrada')

  if (!post) {
    return (
      <div className="page">
        <div className="wrap empty">
          <h1>Esa nota no está</h1>
          <Link className="btn btn-primary" to="/blog">
            Volver al blog
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <article className="wrap info-page">
        <header className="page-head">
          <p className="meta">{post.date}</p>
          <h1>{post.title}</h1>
          <p className="lead">{post.excerpt}</p>
        </header>
        <div className="info-copy">
          {post.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <Link className="btn btn-ghost" to="/blog">
            Volver al blog
          </Link>
        </div>
      </article>
    </div>
  )
}

export function ReportPage() {
  useTitle('Denunciar contenido')
  const [kind, setKind] = useState('anuncio')
  const [target, setTarget] = useState('')
  const [reason, setReason] = useState('inapropiado')
  const [detail, setDetail] = useState('')
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (target.trim().length < 3) {
      setError('Indica el anuncio, el perfil o el enlace que quieres reportar.')
      return
    }
    if (detail.trim().length < 12) {
      setError('Describe el problema con al menos 12 caracteres.')
      return
    }
    const report = {
      kind,
      target: target.trim(),
      reason,
      detail: detail.trim(),
      email: email.trim(),
      createdAt: Date.now(),
    }
    try {
      const raw = localStorage.getItem(REPORT_KEY)
      const list = raw ? (JSON.parse(raw) as unknown[]) : []
      localStorage.setItem(REPORT_KEY, JSON.stringify([report, ...list].slice(0, 20)))
    } catch {
      // El aviso en pantalla sigue valiendo aunque el navegador bloquee el almacenamiento.
    }
    setError('')
    setSent(true)
  }

  return (
    <div className="page">
      <div className="wrap info-page">
        <header className="page-head">
          <h1>Denunciar contenido</h1>
          <p className="lead">
            Usa este formulario si ves un anuncio, un perfil o un texto que no debería estar en PRIVATA. Esta
            versión guarda el reporte en tu navegador y no lo envía a un equipo real.
          </p>
        </header>
        {sent ? (
          <div className="info-copy">
            <p>Recibimos el reporte en este navegador. Gracias por avisar.</p>
            <p className="meta">Si hay peligro inmediato, contacta a las autoridades locales.</p>
            <div className="info-actions">
              <button className="btn btn-primary" type="button" onClick={() => setSent(false)}>
                Enviar otro reporte
              </button>
              <Link className="btn btn-ghost" to="/explorar">
                Volver a Explorar
              </Link>
            </div>
          </div>
        ) : (
          <form className="report-form" onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="reporte-tipo">Qué quieres reportar</label>
              <select id="reporte-tipo" value={kind} onChange={(event) => setKind(event.target.value)}>
                <option value="anuncio">Un anuncio</option>
                <option value="perfil">Un perfil</option>
                <option value="otro">Otro contenido</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="reporte-objetivo">Nombre o enlace</label>
              <input
                id="reporte-objetivo"
                value={target}
                onChange={(event) => setTarget(event.target.value)}
                placeholder="Nombre del perfil o URL"
                autoComplete="off"
              />
            </div>
            <div className="field">
              <label htmlFor="reporte-motivo">Motivo</label>
              <select id="reporte-motivo" value={reason} onChange={(event) => setReason(event.target.value)}>
                <option value="inapropiado">Contenido inapropiado</option>
                <option value="menor">Posible menor de edad</option>
                <option value="estafa">Estafa o suplantación</option>
                <option value="otro">Otro</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="reporte-detalle">Detalle</label>
              <textarea
                id="reporte-detalle"
                rows={5}
                value={detail}
                onChange={(event) => setDetail(event.target.value)}
                placeholder="Qué viste y por qué debería revisarse"
              />
            </div>
            <div className="field">
              <label htmlFor="reporte-correo">Correo, si quieres dejarlo (opcional)</label>
              <input
                id="reporte-correo"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@correo.com"
                autoComplete="email"
              />
            </div>
            {error ? <p className="field-error">{error}</p> : null}
            <button className="btn btn-primary" type="submit">
              Enviar reporte
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
