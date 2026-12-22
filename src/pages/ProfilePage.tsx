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
import { profileFor, SET_UNLOCK_PRICE, type ProfileHighlight, type ProfilePost } from '../lib/profile'
import {
  canViewExclusive,
  clearUnlocksFor,
  isFollowing,
  isLiked,
  isSaved,
  isUnlocked,
  isVip,
  setVip,
  toggleFollow,
  toggleLike,
  toggleSave,
  unlockPost,
} from '../lib/social'
import { useTitle } from '../lib/title'
import type { Ad } from '../types'

type TabId = 'feed' | 'galeria' | 'anuncios' | 'resenas'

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
  const detailTitleId = useId()
  const [tab, setTab] = useState<TabId>('feed')
  const [contactOpen, setContactOpen] = useState(false)
  const [detailOpen, setDetailOpen] = useState(false)
  const [highlight, setHighlight] = useState<ProfileHighlight | null>(null)
  const [post, setPost] = useState<ProfilePost | null>(null)
  const [following, setFollowing] = useState(() => isFollowing(ad.id))
  const [vip, setVipState] = useState(() => isVip(ad.id))
  const [unlockTick, setUnlockTick] = useState(0)
  const closeContact = useCallback(() => setContactOpen(false), [])
  const closeHighlight = useCallback(() => setHighlight(null), [])
  const closePost = useCallback(() => setPost(null), [])
  const closeDetail = useCallback(() => setDetailOpen(false), [])

  useEffect(() => {
    setFollowing(isFollowing(ad.id))
    setVipState(isVip(ad.id))
    setTab('feed')
    setPost(null)
    setHighlight(null)
    setContactOpen(false)
    setDetailOpen(false)
  }, [ad.id])

  const ratingLabel = ad.reviewCount > 0 ? `★ ${ratingText(ad.rating)}` : 'Sin reseñas'
  const unlocked = (item: ProfilePost) => !item.exclusive || canViewExclusive(ad.id, item.id)

  function activateVip() {
    setVip(ad.id, true)
    setVipState(true)
    setUnlockTick((value) => value + 1)
  }

  function leaveVip() {
    setVip(ad.id, false)
    clearUnlocksFor(ad.id)
    setVipState(false)
    setUnlockTick((value) => value + 1)
  }

  function unlockOne(item: ProfilePost) {
    unlockPost(item.id)
    setUnlockTick((value) => value + 1)
  }

  function openPost(item: ProfilePost) {
    if (!unlocked(item)) return
    setPost(item)
  }

  return (
    <div className={`profile-page profile-page-${plan}${boosted ? ' is-top' : ''}${vip ? ' is-vip' : ''}`}>
      <section className={`profile-banner profile-banner-${plan}${boosted ? ' is-top' : ''}`} aria-label="Portada">
        <img
          className="profile-banner-photo"
          src={profile.banner.src}
          alt=""
          style={{ objectPosition: profile.banner.position }}
        />
        <div className="profile-banner-shade" />
        <div className="profile-banner-bar">
          <Link className="profile-back" to={`/anuncio/${ad.id}`}>
            ← Volver al anuncio
          </Link>
          <p className="profile-banner-stats">
            <span>
              <Icon name="camera" size={14} /> {profile.photoCount} fotos
            </span>
            <span>
              <Icon name="lock" size={14} /> {profile.exclusiveCount} exclusivos
            </span>
            <span>{ratingLabel}</span>
          </p>
        </div>
      </section>

      <div className="profile-shell">
        <header className="profile-identity">
          <div className={`profile-avatar-wrap profile-ring-${plan}${boosted ? ' is-top' : ''}`}>
            <img
              className="profile-avatar"
              src={profile.cover.src}
              alt={`Retrato de ${ad.name}`}
              style={{ objectPosition: profile.cover.position }}
            />
            <span className="profile-status" title={profile.presence}>
              <span className="sr-only">{profile.presence}</span>
            </span>
            {boosted ? <span className="profile-avatar-top">TOP</span> : null}
          </div>

          <div className="profile-identity-copy">
            <div className="profile-name-row">
              <h1>{ad.name}</h1>
              <span className="profile-handle">{profile.handle}</span>
            </div>
            <p className="detail-badges">
              <span className={`badge-plan badge-plan-${plan}`}>{planLabel(plan)}</span>
              {boosted ? <span className="badge-top">TOP</span> : null}
              <span className={ad.demo ? 'badge badge-demo' : 'badge'}>{ad.demo ? 'Demostración' : 'Tu anuncio'}</span>
              {age ? <span className="badge">{age} años</span> : null}
              <span className="badge profile-presence">{profile.presence}</span>
            </p>
            <div className="profile-actions">
              <button
                className={following ? 'btn btn-ghost is-following' : 'btn btn-ghost'}
                type="button"
                aria-pressed={following}
                onClick={() => setFollowing(toggleFollow(ad.id))}
              >
                {following ? 'Siguiendo' : 'Seguir'}
              </button>
              <button className="btn btn-primary" type="button" onClick={() => setContactOpen(true)}>
                Contactar
              </button>
              <button className="btn btn-ghost" type="button" onClick={() => setDetailOpen(true)}>
                Enviar detalle
              </button>
            </div>
            <div className="profile-bio">
              <p>{ad.description}</p>
              <p className="profile-place">
                <Icon name="pin" size={16} />
                {ad.city} · {modalityLabel(ad.modality)} · {ad.coverage || 'Cobertura por confirmar'}
              </p>
              <p className="profile-rate">
                {cop(ad.price)} <span>/ {unitLabel(ad.unit)}</span>
              </p>
            </div>
          </div>
        </header>

        <aside className="profile-vip" aria-label="Suscripción VIP de demostración">
          <VipCard
            ad={ad}
            monthly={profile.vipMonthly}
            bundle={profile.vipBundle}
            exclusiveCount={profile.exclusiveCount}
            vip={vip}
            onSubscribe={activateVip}
            onLeave={leaveVip}
            onContact={() => setContactOpen(true)}
          />
        </aside>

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

        <div className="profile-main">
          <div className="profile-tabs" role="tablist" aria-label="Contenido del perfil">
            <TabButton id="feed" current={tab} onSelect={setTab} icon="feed" label="Feed" />
            <TabButton id="galeria" current={tab} onSelect={setTab} icon="grid" label="Galería" />
            <TabButton id="anuncios" current={tab} onSelect={setTab} icon="user" label="Anuncios" />
            <TabButton id="resenas" current={tab} onSelect={setTab} icon="star" label="Reseñas" />
          </div>

          {tab === 'feed' ? (
            <div className="profile-stream" role="tabpanel" aria-label="Feed" data-unlock={unlockTick}>
              <p className="profile-demo-note">
                Las publicaciones exclusivas y la suscripción VIP son una simulación visual. No hay cobro ni pasarela de
                pago.
              </p>
              {profile.posts.map((item) => (
                <FeedCard
                  key={item.id}
                  ad={ad}
                  handle={profile.handle}
                  cover={profile.cover.src}
                  coverPosition={profile.cover.position}
                  post={item}
                  open={unlocked(item)}
                  vip={vip}
                  onOpen={() => openPost(item)}
                  onSubscribe={activateVip}
                  onUnlock={() => unlockOne(item)}
                  onDetail={() => setDetailOpen(true)}
                />
              ))}
            </div>
          ) : null}

          {tab === 'galeria' ? (
            <div className="profile-gallery" role="tabpanel" aria-label="Galería" data-unlock={unlockTick}>
              {profile.posts.map((item) => {
                const open = unlocked(item)
                return (
                  <button
                    key={item.id}
                    className={open ? 'profile-tile' : 'profile-tile is-locked'}
                    type="button"
                    onClick={() => (open ? setPost(item) : unlockOne(item))}
                    aria-label={
                      open
                        ? `Abrir foto de ${ad.name}`
                        : `Desbloquear set exclusivo de ${ad.name} en modo demostración`
                    }
                  >
                    <img src={item.src} alt="" style={{ objectPosition: item.position }} />
                    {item.exclusive ? (
                      <span className="profile-tile-flag">{open ? 'VIP' : 'Exclusivo'}</span>
                    ) : (
                      <span className="profile-tile-flag is-public">Público</span>
                    )}
                    {open ? null : (
                      <span className="profile-tile-lock">
                        <Icon name="lock" size={18} />
                        Desbloquear
                      </span>
                    )}
                  </button>
                )
              })}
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
                    ['Suscripción VIP', `${cop(profile.vipMonthly)} / mes · demostración`],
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
      </div>

      {contactOpen ? <ContactDialog ad={ad} href={href} preview={false} titleId={titleId} onClose={closeContact} /> : null}
      {detailOpen ? (
        <InfoDialog title="Enviar detalle" titleId={detailTitleId} onClose={closeDetail}>
          <p>
            Enviar detalle es una simulación de demostración. No se envía dinero, no hay pasarela de pago y nadie recibe
            un aviso.
          </p>
        </InfoDialog>
      ) : null}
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
          onDetail={() => {
            setPost(null)
            setDetailOpen(true)
          }}
        />
      ) : null}
    </div>
  )
}

function VipCard({
  ad,
  monthly,
  bundle,
  exclusiveCount,
  vip,
  onSubscribe,
  onLeave,
  onContact,
}: {
  ad: Ad
  monthly: number
  bundle: number
  exclusiveCount: number
  vip: boolean
  onSubscribe: () => void
  onLeave: () => void
  onContact: () => void
}) {
  return (
    <div className="vip-card">
      <p className="vip-kicker">Acceso exclusivo</p>
      <h2>Suscripción VIP</h2>
      <p className="vip-price">
        {cop(monthly)} <span>/ mes</span>
      </p>
      <ul className="vip-perks">
        <li>Acceso a fotos y sets exclusivos</li>
        <li>Prioridad en agenda y respuesta</li>
        <li>Promociones y contenido privado</li>
        <li>{exclusiveCount} sets exclusivos en este perfil</li>
      </ul>
      {vip ? (
        <>
          <p className="vip-active">Vista VIP de demostración activa. Las publicaciones exclusivas están desbloqueadas.</p>
          <button className="btn btn-ghost" type="button" onClick={onLeave}>
            Salir de la vista VIP
          </button>
        </>
      ) : (
        <>
          <button className="btn btn-primary vip-cta" type="button" onClick={onSubscribe}>
            Suscribirme · {cop(monthly)}/mes (Demo)
          </button>
          <button className="btn btn-ghost" type="button" onClick={onSubscribe}>
            3 meses · 20% off · {cop(bundle)} (Demo)
          </button>
        </>
      )}
      <p className="meta">Simulación visual. No hay cobro real ni pasarela de pago.</p>
      <div className="vip-booking">
        <p className="vip-kicker">Reserva presencial</p>
        <p className="profile-rate">
          {cop(ad.price)} <span>/ {unitLabel(ad.unit)}</span>
        </p>
        <p className="meta">Anuncio activo · {ad.availability || 'Con cita previa'}</p>
        <div className="vip-booking-actions">
          <button className="btn btn-primary" type="button" onClick={onContact}>
            Contactar
          </button>
          <Link className="btn btn-ghost" to={`/anuncio/${ad.id}`}>
            Ver ficha del anuncio
          </Link>
        </div>
      </div>
    </div>
  )
}

function FeedCard({
  ad,
  handle,
  cover,
  coverPosition,
  post,
  open,
  vip,
  onOpen,
  onSubscribe,
  onUnlock,
  onDetail,
}: {
  ad: Ad
  handle: string
  cover: string
  coverPosition: string
  post: ProfilePost
  open: boolean
  vip: boolean
  onOpen: () => void
  onSubscribe: () => void
  onUnlock: () => void
  onDetail: () => void
}) {
  const [liked, setLiked] = useState(() => isLiked(post.id))
  const [saved, setSaved] = useState(() => isSaved(post.id))
  const likes = post.likes + (liked ? 1 : 0)

  useEffect(() => {
    setLiked(isLiked(post.id))
    setSaved(isSaved(post.id))
  }, [post.id])

  return (
    <article className={open ? 'feed-card' : 'feed-card is-locked'}>
      <header className="feed-head">
        <img src={cover} alt="" style={{ objectPosition: coverPosition }} />
        <div>
          <p className="feed-name">
            {ad.name} <span>{handle}</span>
          </p>
          <p className="meta">
            {post.timeLabel} · {post.location}
          </p>
        </div>
        <span className={post.exclusive ? 'feed-tag is-exclusive' : 'feed-tag'}>
          {post.exclusive ? 'Exclusivo VIP' : 'Público'}
        </span>
      </header>
      <p className="feed-caption">{post.caption}</p>
      <button className="feed-photo" type="button" onClick={open ? onOpen : undefined} disabled={!open}>
        <img src={post.src} alt="" style={{ objectPosition: post.position }} />
        {open ? null : (
          <span className="feed-lock">
            <Icon name="lock" size={28} />
            <strong>Set exclusivo · {post.photoCount} fotos</strong>
            <span>Contenido VIP de demostración</span>
          </span>
        )}
      </button>
      {open ? null : (
        <div className="feed-unlock">
          <button className="btn btn-primary" type="button" onClick={onSubscribe}>
            Desbloquear con VIP (Demo)
          </button>
          <button className="btn btn-ghost" type="button" onClick={onUnlock}>
            Desbloquear set · {cop(SET_UNLOCK_PRICE)} (Demo)
          </button>
        </div>
      )}
      <div className="feed-actions">
        <button
          className={liked ? 'feed-action is-on' : 'feed-action'}
          type="button"
          aria-pressed={liked}
          onClick={() => setLiked(toggleLike(post.id))}
        >
          <Icon name="heart" size={18} filled={liked} />
          Me gusta · {likes}
        </button>
        <button
          className={saved ? 'feed-action is-on' : 'feed-action'}
          type="button"
          aria-pressed={saved}
          onClick={() => setSaved(toggleSave(post.id))}
        >
          <Icon name="bookmark" size={18} filled={saved} />
          {saved ? 'Guardado' : 'Guardar'}
        </button>
        <button className="feed-action" type="button" onClick={onDetail}>
          <Icon name="send" size={18} />
          Enviar detalle
        </button>
      </div>
      {vip && post.exclusive ? <p className="feed-vip-note">Desbloqueado con la vista VIP de demostración.</p> : null}
      {!vip && post.exclusive && isUnlocked(post.id) ? (
        <p className="feed-vip-note">Set desbloqueado en este navegador · demostración, sin cobro.</p>
      ) : null}
    </article>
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
  icon: 'feed' | 'grid' | 'user' | 'star'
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
  onDetail,
}: {
  ad: Ad
  post: ProfilePost
  titleId: string
  onClose: () => void
  onContact: () => void
  onDetail: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [liked, setLiked] = useState(() => isLiked(post.id))
  const [saved, setSaved] = useState(() => isSaved(post.id))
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
          <p className="meta">
            {post.exclusive ? 'Publicación exclusiva VIP · demostración' : 'Publicación pública'} · {post.comments}{' '}
            comentarios de demostración
          </p>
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
            <button
              className={saved ? 'btn btn-ghost is-liked' : 'btn btn-ghost'}
              type="button"
              aria-pressed={saved}
              onClick={() => setSaved(toggleSave(post.id))}
            >
              <Icon name="bookmark" size={18} filled={saved} />
              {saved ? 'Guardado' : 'Guardar'}
            </button>
            <button className="btn btn-ghost" type="button" onClick={onDetail}>
              Enviar detalle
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
