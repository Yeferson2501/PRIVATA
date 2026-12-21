import { Link, useNavigate, useParams } from 'react-router-dom'
import { AdDetail } from '../components/AdDetail'
import { useAds } from '../context/AdsContext'
import { useFlight } from '../context/Flight'
import { planOf } from '../lib/format'
import { useTitle } from '../lib/title'
import { useEffect } from 'react'

export function DetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { ads, remove } = useAds()
  const { flight, clear } = useFlight()
  const ad = ads.find((item) => item.id === id)
  useTitle(ad?.name ?? 'Anuncio no encontrado')

  useEffect(() => {
    if (!ad && flight) clear()
  }, [ad, clear, flight])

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

  const related = [
    ...ads.filter((item) => item.id !== ad.id && planOf(item) === planOf(ad)),
    ...ads.filter((item) => item.id !== ad.id && planOf(item) !== planOf(ad) && (item.city === ad.city || item.category === ad.category)),
    ...ads.filter((item) => item.id !== ad.id && planOf(item) !== planOf(ad) && item.city !== ad.city && item.category !== ad.category),
  ].slice(0, 4)

  return (
    <div className="detail-page">
      <AdDetail
        ad={ad}
        related={related}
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
  )
}
