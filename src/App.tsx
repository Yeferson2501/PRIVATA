import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AgeGate, BottomNav, Footer, Header } from './components/Chrome'
import { Cursor } from './components/Cursor'
import { AdsProvider, useAds } from './context/AdsContext'
import { FavoritesProvider } from './context/Favorites'
import { FlightProvider, useFlight } from './context/Flight'
import { rememberAdsListing } from './lib/adsReturn'
import { hasAdultConsent, grantAdultConsent } from './lib/storage'
import { useTitle } from './lib/title'
import { DetailPage } from './pages/DetailPage'
import { ExplorePage } from './pages/ExplorePage'
import { HomePage } from './pages/HomePage'
import { MinePage } from './pages/MinePage'
import { ProfilePage } from './pages/ProfilePage'
import { PublishPage } from './pages/PublishPage'

function Shell() {
  const location = useLocation()
  const { saveWarning } = useAds()
  const { flight, clear } = useFlight()

  useEffect(() => {
    if (flight && !location.pathname.startsWith('/anuncio/')) clear()
  }, [clear, flight, location.pathname])

  useEffect(() => {
    rememberAdsListing(location.pathname, location.search)
  }, [location.pathname, location.search])

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (location.hash) {
      document.querySelector(location.hash)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' })
      return
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname, location.hash])

  return (
    <>
      <a className="skip" href="#contenido">
        Saltar al contenido
      </a>
      <Header />
      {saveWarning ? (
        <p className="banner" role="alert">
          {saveWarning}
        </p>
      ) : null}
      <main id="contenido">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/explorar" element={<ExplorePage />} />
          <Route path="/anuncio/:id" element={<DetailPage />} />
          <Route path="/perfil/:id" element={<ProfilePage />} />
          <Route path="/publicar" element={<PublishPage />} />
          <Route path="/mis-anuncios" element={<MinePage />} />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <Footer />
      <BottomNav />
    </>
  )
}

function Missing() {
  useTitle('Página no encontrada')
  return (
    <div className="page">
      <div className="wrap empty">
        <h1>No encontramos esa página</h1>
        <Link className="btn btn-primary" to="/">
          Volver al inicio
        </Link>
      </div>
    </div>
  )
}

export function App() {
  const [adult, setAdult] = useState(hasAdultConsent)
  const [declined, setDeclined] = useState(false)
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '')
  return (
    <>
      <Cursor />
      {adult ? (
        <FavoritesProvider>
          <AdsProvider>
            <BrowserRouter basename={basename}>
              <FlightProvider>
                <Shell />
              </FlightProvider>
            </BrowserRouter>
          </AdsProvider>
        </FavoritesProvider>
      ) : (
        <AgeGate
          declined={declined}
          onAccept={() => {
            grantAdultConsent()
            setAdult(true)
          }}
          onDecline={() => setDeclined(true)}
          onBack={() => setDeclined(false)}
        />
      )}
    </>
  )
}
