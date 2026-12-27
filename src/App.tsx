import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AgeGate, BottomNav, Footer, Header } from './components/Chrome'
import { Cursor } from './components/Cursor'
import { AdsProvider, useAds } from './context/AdsContext'
import { FavoritesProvider } from './context/Favorites'
import { FlightProvider, useFlight } from './context/Flight'
import { rememberAdsListing } from './lib/adsReturn'
import { clearAdultConsent } from './lib/storage'
import { useTitle } from './lib/title'
import { DetailPage } from './pages/DetailPage'
import { ExplorePage } from './pages/ExplorePage'
import { HomePage } from './pages/HomePage'
import {
  AboutPage,
  BlogPage,
  BlogPostPage,
  PrivacyPage,
  ReportPage,
  SitemapPage,
  TermsPage,
} from './pages/InfoPages'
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
          <Route path="/denunciar" element={<ReportPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogPostPage />} />
          <Route path="/mapa-del-sitio" element={<SitemapPage />} />
          <Route path="/terminos" element={<TermsPage />} />
          <Route path="/privacidad" element={<PrivacyPage />} />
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
  const [adult, setAdult] = useState(false)
  const [declined, setDeclined] = useState(false)
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '')

  useEffect(() => {
    clearAdultConsent()
  }, [])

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
          onAccept={() => setAdult(true)}
          onDecline={() => setDeclined(true)}
          onBack={() => setDeclined(false)}
        />
      )}
    </>
  )
}
