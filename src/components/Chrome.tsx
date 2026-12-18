import { NavLink } from 'react-router-dom'
import { asset } from '../lib/format'
import { useTitle } from '../lib/title'
import { Icon } from './Icons'

const LINKS = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/explorar', label: 'Explorar', end: false },
  { to: '/mis-anuncios', label: 'Mis anuncios', end: false },
]

function navClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'nav-link active' : 'nav-link'
}

export function Header() {
  return (
    <header className="header">
      <NavLink to="/" end className="brand" aria-label="PRIVATA, inicio">
        <img src={asset('melon.png')} alt="" width={56} height={56} />
        <span className="brand-name">Privata</span>
      </NavLink>
      <nav className="nav-pill" aria-label="Secciones">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <NavLink to="/publicar" className="btn btn-primary header-publish">
        Publica tu anuncio
      </NavLink>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-row">
        <p>© 2026 PRIVATA. Solo mayores de 18 años.</p>
        <nav aria-label="Pie">
          <NavLink to="/explorar">Explorar</NavLink>
          <NavLink to="/publicar">Publicar</NavLink>
          <NavLink to="/#discrecion">Discreción</NavLink>
        </nav>
        <p>Los anuncios de demostración son ficticios.</p>
      </div>
    </footer>
  )
}

export function BottomNav() {
  const items = [
    { to: '/', label: 'Inicio', icon: 'home' as const, end: true },
    { to: '/explorar', label: 'Explorar', icon: 'search' as const, end: false },
    { to: '/publicar', label: 'Publicar', icon: 'plus' as const, end: false },
    { to: '/mis-anuncios', label: 'Míos', icon: 'user' as const, end: false },
  ]
  return (
    <nav className="bottom-nav" aria-label="Secciones">
      {items.map((item) => (
        <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
          <Icon name={item.icon} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}

export function AgeGate({
  declined,
  onAccept,
  onDecline,
  onBack,
}: {
  declined: boolean
  onAccept: () => void
  onDecline: () => void
  onBack: () => void
}) {
  useTitle(declined ? 'Solo mayores de 18' : undefined)
  return (
    <div className="gate-screen">
      <div className="gate">
        <div className="brand">
          <img src={asset('melon.png')} alt="" width={72} height={72} />
          <span className="brand-name">Privata</span>
        </div>
        {declined ? (
          <>
            <h1>PRIVATA es solo para mayores de 18 años</h1>
            <p>Si tocaste esa opción por error, puedes volver a la confirmación.</p>
            <button className="btn btn-primary" type="button" onClick={onBack} autoFocus>
              Volver a la confirmación
            </button>
          </>
        ) : (
          <>
            <h1>Entra si tienes 18 años o más</h1>
            <p>
              Este espacio muestra anuncios de compañía para adultos. Los de demostración son ficticios y no abren un
              chat con nadie.
            </p>
            <div className="gate-actions">
              <button className="btn btn-primary" type="button" onClick={onAccept} autoFocus>
                Tengo 18 años o más
              </button>
              <button className="btn btn-ghost" type="button" onClick={onDecline}>
                Soy menor de 18
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
