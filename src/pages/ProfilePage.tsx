import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import { AdGrid } from '../components/AdCard'
import { ContactDialog } from '../components/ContactDialog'
import { Icon } from '../components/Icons'
import { useAds } from '../context/AdsContext'
import { isTopBoosted } from '../lib/boost'
import {
  categoryLabel,
  contactHref,
  cop,
  modalityLabel,
  planLabel,
  planOf,
  ratingText,
  unitLabel,
} from '../lib/format'
import { ageFor } from '../lib/media'
import { profileFor, type ProfileHighlight, type ProfilePost } from '../lib/profile'
import { isFollowing, isLiked, toggleFollow, toggleLike } from '../lib/social'
import { useTitle } from '../lib/title'
import type { Ad } from '../types'

type TabId = 'publicaciones' | 'anuncios' | 'resenas'

export function ProfilePage() {
  const { id } = useParams()
  const { ads } = useAds()
  const ad = ads.find((item) => item.id === id)
  useTitle(ad ? `Perfil de ${ad.name}` : 'Perfil no encontrado')

  if (!ad) {
    return (
      <div className="page">
        <div className="wrap empty">
          <h1>Ese perfil no está</h1>
          <p>Puede que el anuncio se haya eliminado o que el enlace esté incompleto.</p>
          <Link className="btn btn-primary" to="/explorar">
            Volver a explorar
          </Link>
        </div>
      </div>
    )
  }

  return <ProfileView ad={ad} ads={ads} />
}

function ProfileView({ ad, ads }: { ad: Ad; ads: Ad[] }) {
  const profile = useMemo(() => profileFor(ad), [ad])
  const relatedAds = useMemo(() => {
    const sameName = ads.filter((item) => item.name.trim().toLowerCase() === ad.name.trim().toLowerCase())
    return sameName.length > 0 ? sameName : [ad]
  }, [ad, ads])
  const plan = planOf(ad)
  const boosted = isTopBoosted(ad)
  const age = ageFor(ad.id)
  const href = contactHref(ad)
  const titleId = useId()
  const highlightTitleId = useId()
  const postTitleId = useId()
  const [tab, setTab] = useState<TabId>('publicaciones')
  const [contactOpen, setContactOpen] = useState(false)
  const [highlight, setHighlight] = useState<ProfileHighlight | null>(null)
  const [post, setPost] = useState<ProfilePost | null>(null)
  const [following, setFollowing] = useState(() => isFollowing(ad.id))
  const closeContact = useCallback(() => setContactOpen(false), [])
  const closeHighlight = useCallback(() => setHighlight(null), [])
  const closePost = useCallback(() => setPost(null), [])

  useEffect(() => {
    setFollowing(isFollowing(ad.id))
    setTab('publicaciones')
    setPost(null)
    setHighlight(null)
    setContactOpen(false)
  }, [ad.id])

  const followers = profile.followers + (following ? 1 : 0)
  const ratingLabel = ad.reviewCount > 0 ? `★ ${ratingText(ad.rating)}` : 'Sin reseñas'

  return (
    <div className="profile-page">
      <div className="detail-band">
        <nav className="crumbs" aria-label="Ruta">
          <Link to="/">Inicio</Link>
          <span aria-hidden="true">›</span>
          <Link to="/explorar">Explorar</Link>
          <span aria-hidden="true">›</span>
          <Link to={`/anuncio/${ad.id}`}>{ad.name}</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">Perfil</span>
        </nav>
        <Link className="profile-back" to={`/anuncio/${ad.id}`}>
          ← Volver al anuncio
        </Link>
      </div>

      <div className="profile-body">
        <header className={`profile-hero profile-hero-${plan}${boosted ? ' is-top' : ''}`}>
          <div className={`profile-avatar-wrap profile-ring-${plan}${boosted ? ' is-top' : ''}`}>
            <img
              className="profile-avatar"
              src={profile.cover.src}
              alt={`Retrato de ${ad.name}`}
              style={{ objectPosition: profile.cover.position }}
            />
            {boosted ? <span className="profile-avatar-top">TOP</span> : null}
          </div>

          <div className="profile-identity">
            <div className="profile-name-row">
              <h1>{ad.name}</h1>
              <span className="profile-handle">{profile.handle}</span>
            </div>
            <p className="detail-badges">
              <span className={ad.demo ? 'badge badge-demo' : 'badge'}>{ad.demo ? 'Demostración' : 'Tu anuncio'}</span>
              {boosted ? <span className="badge-top">TOP</span> : null}
              <span className={`badge-plan badge-plan-${plan}`}>{planLabel(plan)}</span>
              {age ? <span className="badge">{age} años</span> : null}
            </p>
            <div className="profile-actions">
              <button className="btn btn-primary" type="button" onClick={() => setContactOpen(true)}>
                Contactar
              </button>
              <Link className="btn btn-ghost" to={`/anuncio/${ad.id}`}>
                Volver al anuncio
              </Link>
              <button
                className={following ? 'btn btn-ghost is-following' : 'btn btn-ghost'}
                type="button"
                aria-pressed={following}
                onClick={() => setFollowing(toggleFollow(ad.id))}
              >
                {following ? 'Siguiendo' : 'Seguir'}
              </button>
            </div>
            <dl className="profile-metrics">
              <div>
                <dt>Publicaciones</dt>
                <dd>{profile.posts.length}</dd>
              </div>
              <div>
                <dt>Seguidores</dt>
                <dd>{followers.toLocaleString('es-CO')}</dd>
              </div>
              <div>
                <dt>Reseñas</dt>
                <dd>{ad.reviewCount > 0 ? `${ad.reviewCount} · ${ratingLabel}` : ratingLabel}</dd>
              </div>
            </dl>
            <p className="profile-place">
              <Icon name="pin" size={16} />
              {ad.city} · {modalityLabel(ad.modality)}
            </p>
            <div className="profile-bio">
              <p>{ad.description}</p>
              <p className="meta">{ad.coverage || 'Cobertura por confirmar'}</p>
              <p className="profile-rate">
                {cop(ad.price)} <span>/ {unitLabel(ad.unit)}</span>
              </p>
            </div>
          </div>
        </header>

        <section className="profile-highlights" aria-label="Destacados">
          {profile.highlights.map((item) => (
            <button
              key={item.id}
              className="profile-highlight"
              type="button"
              onClick={() => setHighlight(item)}
              aria-label={`Ver ${item.label}`}
            >
              <span className={`profile-highlight-ring profile-ring-${plan}`}>
                <span>{item.label.slice(0, 1)}</span>
              </span>
              <span>{item.label}</span>
            </button>
          ))}
        </section>

        <div className="profile-tabs" role="tablist" aria-label="Contenido del perfil">
          <TabButton id="publicaciones" current={tab} onSelect={setTab} icon="grid" label="Publicaciones" />
          <TabButton id="anuncios" current={tab} onSelect={setTab} icon="user" label="Anuncios" />
          <TabButton id="resenas" current={tab} onSelect={setTab} icon="star" label="Reseñas" />
        </div>

        {tab === 'publicaciones' ? (
          <div className="profile-feed" role="tabpanel" aria-label="Publicaciones">
            {profile.posts.map((item) => (
              <button
                key={item.id}
                className="profile-post"
                type="button"
                onClick={() => setPost(item)}
                aria-label={`Abrir publicación de ${ad.name}`}
              >
                <img src={item.src} alt="" style={{ objectPosition: item.position }} />
                <span className="profile-post-hover" aria-hidden="true">
                  <span>
                    <Icon name="heart" size={16} filled /> {item.likes + (isLiked(item.id) ? 1 : 0)}
                  </span>
                  <span>
                    <Icon name="comment" size={16} /> {item.comments}
                  </span>
                </span>
              </button>
            ))}
          </div>
        ) : null}

        {tab === 'anuncios' ? (
          <div className="profile-ads" role="tabpanel" aria-label="Anuncios">
            <AdGrid ads={relatedAds} density={plan} />
          </div>
        ) : null}

        {tab === 'resenas' ? (
          <div className="profile-info" role="tabpanel" aria-label="Reseñas e información">
            <section>
              <h2>Reseñas</h2>
              {profile.reviews.length > 0 ? (
                <ul className="profile-reviews">
                  {profile.reviews.map((item) => (
                    <li key={`${item.author}-${item.text}`}>
                      <figure className="review">
                        <figcaption>
                          {item.author} · {ratingText(item.score)} de 5
                          {ad.demo ? ' · Ejemplo' : ''}
                        </figcaption>
                        <blockquote>{item.text}</blockquote>
                      </figure>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="meta">Todavía no hay reseñas. En esta versión solo el catálogo de demostración trae ejemplos.</p>
              )}
            </section>
            <section>
              <h2>Información</h2>
              <dl className="attrs">
                {[
                  ['Categoría', categoryLabel(ad.category)],
                  ['Ciudad', ad.city],
                  ['Modalidad', modalityLabel(ad.modality)],
                  ['Cobertura', ad.coverage || 'Por confirmar'],
                  ['Disponibilidad', ad.availability || 'Con cita previa'],
                  ['Plan', planLabel(plan)],
                  ['Tarifa', `${cop(ad.price)} / ${unitLabel(ad.unit)}`],
                  ['Boost', boosted ? 'En el Top · activo' : 'Sin boost activo'],
                  ['Estado', ad.demo ? 'Demostración' : 'Tu anuncio'],
                ].map(([label, value]) => (
                  <div className="attr" key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          </div>
        ) : null}
      </div>

      {contactOpen ? <ContactDialog ad={ad} href={href} preview={false} titleId={titleId} onClose={closeContact} /> : null}
      {highlight ? (
        <InfoDialog title={highlight.title} titleId={highlightTitleId} onClose={closeHighlight}>
          {highlight.body.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </InfoDialog>
      ) : null}
      {post ? (
        <PostDialog
          ad={ad}
          post={post}
          titleId={postTitleId}
          onClose={closePost}
          onContact={() => {
            setPost(null)
            setContactOpen(true)
          }}
        />
      ) : null}
    </div>
  )
}

function TabButton({
  id,
  current,
  onSelect,
  icon,
  label,
}: {
  id: TabId
  current: TabId
  onSelect: (id: TabId) => void
  icon: 'grid' | 'user' | 'star'
  label: string
}) {
  const selected = current === id
  return (
    <button
      className={selected ? 'profile-tab is-active' : 'profile-tab'}
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={() => onSelect(id)}
    >
      <Icon name={icon} size={16} />
      {label}
    </button>
  )
}

function InfoDialog({
  title,
  titleId,
  onClose,
  children,
}: {
  title: string
  titleId: string
  onClose: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  useDialogLock(ref, onClose)
  return createPortal(
    <div className="scrim" onMouseDown={onClose}>
      <div
        ref={ref}
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="dialog-head">
          <h2 id={titleId}>{title}</h2>
          <button className="icon-btn" type="button" onClick={onClose} aria-label="Cerrar">
            <Icon name="close" />
          </button>
        </div>
        {children}
        <button className="btn btn-ghost" type="button" onClick={onClose}>
          Cerrar
        </button>
      </div>
    </div>,
    document.body,
  )
}

function PostDialog({
  ad,
  post,
  titleId,
  onClose,
  onContact,
}: {
  ad: Ad
  post: ProfilePost
  titleId: string
  onClose: () => void
  onContact: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [liked, setLiked] = useState(() => isLiked(post.id))
  useDialogLock(ref, onClose)
  const likes = post.likes + (liked ? 1 : 0)

  return createPortal(
    <div className="scrim" onMouseDown={onClose}>
      <div
        ref={ref}
        className="dialog post-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="post-dialog-photo">
          <img src={post.src} alt="" style={{ objectPosition: post.position }} />
        </div>
        <div className="post-dialog-copy">
          <div className="dialog-head">
            <div>
              <h2 id={titleId}>{ad.name}</h2>
              <p className="meta">
                {post.location} · {post.dateLabel}
              </p>
            </div>
            <button className="icon-btn" type="button" onClick={onClose} aria-label="Cerrar">
              <Icon name="close" />
            </button>
          </div>
          <p>{post.caption}</p>
          <p className="meta">{post.comments} comentarios de demostración</p>
          <div className="post-dialog-actions">
            <button
              className={liked ? 'btn btn-ghost is-liked' : 'btn btn-ghost'}
              type="button"
              aria-pressed={liked}
              onClick={() => setLiked(toggleLike(post.id))}
            >
              <Icon name="heart" size={18} filled={liked} />
              {liked ? 'Te gusta' : 'Me gusta'} · {likes}
            </button>
            <Link className="btn btn-ghost" to={`/anuncio/${ad.id}`}>
              Ver anuncio
            </Link>
            <button className="btn btn-primary" type="button" onClick={onContact}>
              Contactar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function useDialogLock(ref: RefObject<HTMLDivElement | null>, onClose: () => void) {
  useEffect(() => {
    const root = ref.current
    const nodes = root ? [...root.querySelectorAll<HTMLElement>('button, a[href]')] : []
    nodes[0]?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab' || nodes.length === 0) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [onClose, ref])
}
