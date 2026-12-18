import { Link } from 'react-router-dom'
import { AdCard } from '../components/AdCard'
import { ConfirmDelete } from '../components/ConfirmDelete'
import { useAds } from '../context/AdsContext'
import { useTitle } from '../lib/title'

export function MinePage() {
  useTitle('Tus anuncios')
  const { userAds, remove } = useAds()

  return (
    <div className="page">
      <div className="wrap">
        <h1>Tus anuncios</h1>
        <p className="lead">Solo aparecen en este navegador. Puedes abrirlos o eliminarlos.</p>
        {userAds.length === 0 ? (
          <div className="empty">
            <p>Todavía no publicas anuncios en este navegador.</p>
            <Link className="btn btn-primary" to="/publicar">
              Publica tu anuncio
            </Link>
          </div>
        ) : (
          <div className="stack">
            {userAds.map((ad) => (
              <div key={ad.id} className="mine-item">
                <AdCard ad={ad} />
                <ConfirmDelete onConfirm={() => remove(ad.id)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
