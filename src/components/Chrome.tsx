import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { asset } from '../lib/format'
import { useTitle } from '../lib/title'
import { CITIES } from '../types'
import { Icon, type IconName } from './Icons'

const LINKS = [
  { to: '/explorar', label: 'Explorar', end: false },
  { to: '/mis-anuncios', label: 'Mis anuncios', end: false },
  { to: '/publicar', label: 'Publicar', end: false },
]

const MENU_PRIMARY = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/explorar', label: 'Explorar', end: false },
  { to: '/publicar', label: 'Publicar', end: false },
]

const MENU_TOOLS = [
  { to: '/explorar?vista=disponibles', label: 'Disponibles Ahora', icon: 'bolt' as const },
  { to: '/explorar?vista=cerca&categoria=escorts', label: 'Escorts Cerca de Mí', icon: 'nearby' as const },
  { to: '/explorar?vista=nuevos', label: 'Perfiles Nuevos', icon: 'flame' as const },
]

const MENU_OTHER = [
  { to: '/denunciar', label: 'Denunciar Contenido', icon: 'flag' as const },
  { to: '/sobre', label: 'Sobre PRIVATA', icon: 'user' as const },
  { to: '/blog', label: 'Lee nuestro Blog', icon: 'pen' as const },
  { to: '/mapa-del-sitio', label: 'Mapa del Sitio', icon: 'sitemap' as const },
  { to: '/terminos', label: 'Términos de Uso', icon: 'file' as const },
  { to: '/privacidad', label: 'Política de Privacidad', icon: 'file' as const },
]

function linkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'nav-link active' : 'nav-link'
}

function menuItemActive(to: string, pathname: string, search: string, end?: boolean) {
  const url = new URL(to, 'https://privata.local')
  if (url.pathname !== pathname) return false
  if (end && url.pathname === '/' && pathname !== '/') return false
  const want = new URLSearchParams(url.search)
  const have = new URLSearchParams(search)
  if ([...want.keys()].length === 0) {
    if (url.pathname === '/explorar') return !have.get('vista')
    return true
  }
  for (const [key, value] of want) {
    if (have.get(key) !== value) return false
  }
  return true
}

function MenuItem({
  to,
  label,
  icon,
  end,
  onNavigate,
}: {
  to: string
  label: string
  icon?: IconName
  end?: boolean
  onNavigate: () => void
}) {
  const location = useLocation()
  const active = menuItemActive(to, location.pathname, location.search, end)
  return (
    <NavLink
      to={to}
      end={end}
      className={active ? 'menu-link is-active' : 'menu-link'}
      onClick={onNavigate}
    >
      {icon ? <Icon name={icon} size={18} /> : null}
      <span>{label}</span>
    </NavLink>
  )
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
  }, [location.pathname, location.search])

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
            aria-controls="menu-hamburguesa"
            aria-label="Acceso rápido"
            onClick={() => setOpen((current) => !current)}
          >
            <Icon name="menu" size={18} />
          </button>
          {open ? (
            <div className="menu-pop" id="menu-hamburguesa" role="navigation" aria-label="Menú">
              {MENU_PRIMARY.map((link) => (
                <MenuItem
                  key={link.to}
                  to={link.to}
                  label={link.label}
                  end={link.end}
                  onNavigate={() => setOpen(false)}
                />
              ))}
              <p className="menu-label">Herramientas</p>
              {MENU_TOOLS.map((link) => (
                <MenuItem
                  key={link.to}
                  to={link.to}
                  label={link.label}
                  icon={link.icon}
                  onNavigate={() => setOpen(false)}
                />
              ))}
              <p className="menu-label">Otros</p>
              {MENU_OTHER.map((link) => (
                <MenuItem
                  key={link.to}
                  to={link.to}
                  label={link.label}
                  icon={link.icon}
                  onNavigate={() => setOpen(false)}
                />
              ))}
              <p className="menu-label">Ciudades</p>
              {CITIES.map((city) => (
                <MenuItem
                  key={city}
                  to={`/explorar?ciudad=${encodeURIComponent(city)}`}
                  label={city}
                  onNavigate={() => setOpen(false)}
                />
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
        <NavLink to="/sobre">Sobre PRIVATA</NavLink>
        <NavLink to="/terminos">Términos</NavLink>
        <NavLink to="/privacidad">Privacidad</NavLink>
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
