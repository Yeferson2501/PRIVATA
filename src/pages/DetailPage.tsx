import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdDetail } from '../components/AdDetail'
import { useAds } from '../context/AdsContext'
import { useTitle } from '../lib/title'

export function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { ads, remove } = useAds()
  const ad = ads.find((item) => item.id === id)
  useTitle(ad?.name ?? 'Anuncio no encontrado')

  if (!ad) {
    return (
      <div className="page">
        <div className="wrap empty">
          <h1>Ese anuncio no está</h1>
          <p>Puede que lo hayas eliminado o que el enlace esté incompleto.</p>
          <Link className="btn btn-primary" to="/explorar">
            Volver a explorar
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="wrap">
        <AdDetail
          ad={ad}
          onDelete={
            ad.owner
              ? () => {
                  remove(ad.id)
                  navigate('/mis-anuncios')
                }
              : undefined
          }
        />
      </div>
    </div>
  )
}
