const RETURN_KEY = 'privata.ads-return.v1'
const FALLBACK = '/explorar'

function isListingPath(pathname: string) {
  return pathname === '/' || pathname === '/explorar' || pathname === '/mis-anuncios'
}

function safeReturnPath(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return null
  try {
    const url = new URL(value, 'https://privata.local')
    if (!isListingPath(url.pathname)) return null
    return `${url.pathname}${url.search}`
  } catch {
    return null
  }
}

/** Recuerda la lista de anuncios desde la que se puede volver al cerrar un anuncio. */
export function rememberAdsListing(pathname: string, search: string) {
  if (!isListingPath(pathname)) return
  try {
    sessionStorage.setItem(RETURN_KEY, `${pathname}${search}`)
  } catch {
    // El cierre sigue funcionando con el destino de respaldo.
  }
}

/** Destino al cerrar un anuncio: la última lista vista, o Explorar si se abrió por URL directa. */
export function adsReturnPath() {
  try {
    return safeReturnPath(sessionStorage.getItem(RETURN_KEY)) ?? FALLBACK
  } catch {
    return FALLBACK
  }
}
