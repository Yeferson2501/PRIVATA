import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { asset } from '../lib/format'
import { useTitle } from '../lib/title'
import { CITIES } from '../types'
import { Icon } from './Icons'

const LINKS = [
  { to: '/explorar', label: 'Explorar', end: false },
  { to: '/mis-anuncios', label: 'Mis anuncios', end: false },
  { to: '/publicar', label: 'Publicar', end: false },
]

function linkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'nav-link active' : 'nav-link'
}

export function Header() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => {
      const inner = location.pathname !== '/'
      setSolid(inner || window.scrollY > window.innerHeight * 0.3)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [location.pathname])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={solid ? 'header is-solid' : 'header'}>
      <div className="brand-lockup">
        <NavLink to="/" end className="brand" aria-label="PRIVATA, inicio">
          <img className="brand-mark" src={asset('brand/privata-isotipo.png')} alt="" width={42} height={42} />
          <span className="brand-name">Privata</span>
        </NavLink>
        <span className="brand-rule" aria-hidden="true" />
        <span className="brand-place">Colombia · +18</span>
      </div>
      <nav className="nav-center" aria-label="Secciones">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to} end={link.end} className={linkClass}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="header-actions">
        <NavLink to="/publicar" className="btn btn-primary header-cta">
          Publicar anuncio
        </NavLink>
        <div className="menu" ref={menuRef}>
          <button
            type="button"
            className="menu-btn"
            aria-expanded={open}
            aria-label="Acceso rápido"
            onClick={() => setOpen((current) => !current)}
          >
            <Icon name="menu" size={18} />
          </button>
          {open ? (
            <div className="menu-pop">
              <NavLink to="/" end className="menu-link">
                Inicio
              </NavLink>
              {LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} className="menu-link">
                  {link.label}
                </NavLink>
              ))}
              <p className="menu-label">Ciudades</p>
              {CITIES.map((city) => (
                <NavLink key={city} className="menu-link" to={`/explorar?ciudad=${encodeURIComponent(city)}`}>
                  {city}
                </NavLink>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="footer">
      <img className="footer-logo" src={asset('brand/privata-logo-vertical.png')} alt="PRIVATA" width={132} height={168} />
      <nav className="footer-nav" aria-label="Pie">
        <NavLink to="/explorar">Explorar</NavLink>
        <NavLink to="/publicar">Publicar</NavLink>
        <NavLink to="/mis-anuncios">Mis anuncios</NavLink>
        <NavLink to="/#discrecion">Discreción</NavLink>
      </nav>
      <p>© 2026 PRIVATA. Solo mayores de 18 años. Los anuncios de demostración son ficticios.</p>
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
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) => (isActive ? 'tab active' : 'tab')}
        >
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
        <img className="gate-logo" src={asset('brand/privata-logo-vertical.png')} alt="PRIVATA" width={168} height={214} />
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
              Este espacio muestra anuncios de compañía para adultos en Colombia. Los de demostración son ficticios y
              no abren un chat con nadie.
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
