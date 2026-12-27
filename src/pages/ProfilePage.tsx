import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Link, useParams } from 'react-router-dom'
import { Icon, type IconName } from '../components/Icons'
import { TagChips } from '../components/TagChips'
import { useAds } from '../context/AdsContext'
import { isTopBoosted } from '../lib/boost'
import { PROFILE_VIP_FEED_ENABLED } from '../lib/flags'
import {
  categoryLabel,
  channelHref,
  contactLabel,
  cop,
  modalityLabel,
  planLabel,
  planOf,
  ratingText,
  unitLabel,
} from '../lib/format'
import { ageFor } from '../lib/media'
import {
  profileFor,
  SET_UNLOCK_PRICE,
  type ProfileAbout,
  type ProfilePost,
  type ProfileReview,
  type ProfileService,
} from '../lib/profile'
import {
  canViewExclusive,
  clearUnlocksFor,
  isLiked,
  isSaved,
  isUnlocked,
  isVip,
  setVip,
  toggleLike,
  toggleSave,
  unlockPost,
} from '../lib/social'
import { useTitle } from '../lib/title'
import type { Ad } from '../types'

type TabId = 'feed' | 'galeria' | 'servicios' | 'sobre' | 'resenas'
type ChannelId = 'whatsapp' | 'telegram'
const DEFAULT_TAB: TabId = 'galeria'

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

  return <ProfileView ad={ad} />
}

function ProfileView({ ad }: { ad: Ad }) {
  const profile = useMemo(() => profileFor(ad), [ad])
  const plan = planOf(ad)
  const boosted = isTopBoosted(ad)
  const age = ageFor(ad.id)
  const whatsappHref = channelHref(ad, 'whatsapp')
  const telegramHref = channelHref(ad, 'telegram')
  const postTitleId = useId()
  const channelTitleId = useId()
  const [tab, setTab] = useState<TabId>(DEFAULT_TAB)
  const [channel, setChannel] = useState<ChannelId | null>(null)
  const [post, setPost] = useState<ProfilePost | null>(null)
  const [vip, setVipState] = useState(() => isVip(ad.id))
  const [unlockTick, setUnlockTick] = useState(0)
  const closeChannel = useCallback(() => setChannel(null), [])
  const closePost = useCallback(() => setPost(null), [])
  const vipActive = PROFILE_VIP_FEED_ENABLED && vip

  useEffect(() => {
    setVipState(isVip(ad.id))
    setTab(DEFAULT_TAB)
    setPost(null)
    setChannel(null)
  }, [ad.id])

  const unlocked = (item: ProfilePost) =>
    !PROFILE_VIP_FEED_ENABLED || !item.exclusive || canViewExclusive(ad.id, item.id)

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

  function openUnavailable(next: ChannelId) {
    setChannel(next)
  }

  return (
    <div className={`profile-page profile-page-${plan}${boosted ? ' is-top' : ''}${vipActive ? ' is-vip' : ''}`}>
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
            {PROFILE_VIP_FEED_ENABLED ? (
              <span>
                <Icon name="lock" size={14} /> {profile.exclusiveCount} exclusivos
              </span>
            ) : null}
            <span>
              <Icon name="services" size={14} /> {profile.services.length} servicios
            </span>
            <span>
              <Icon name="star" size={14} /> {ad.reviewCount > 0 ? `${ad.reviewCount} reseñas` : 'Sin reseñas'}
            </span>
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
              <ChannelButton channel="whatsapp" href={whatsappHref} onUnavailable={() => openUnavailable('whatsapp')} />
              <ChannelButton channel="telegram" href={telegramHref} onUnavailable={() => openUnavailable('telegram')} />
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
              <TagChips tags={ad.tags} />
            </div>
          </div>
        </header>

        <aside
          className="profile-vip"
          aria-label={PROFILE_VIP_FEED_ENABLED ? 'Suscripción VIP de demostración y reserva' : 'Reserva'}
        >
          {PROFILE_VIP_FEED_ENABLED ? (
            <VipCard
              ad={ad}
              monthly={profile.vipMonthly}
              bundle={profile.vipBundle}
              exclusiveCount={profile.exclusiveCount}
              vip={vip}
              whatsappHref={whatsappHref}
              telegramHref={telegramHref}
              onSubscribe={activateVip}
              onLeave={leaveVip}
              onUnavailable={openUnavailable}
            />
          ) : (
            <BookingCard
              ad={ad}
              whatsappHref={whatsappHref}
              telegramHref={telegramHref}
              onUnavailable={openUnavailable}
            />
          )}
        </aside>

        <div className="profile-main">
          <div
            className="profile-tabs"
            role="tablist"
            aria-label="Contenido del perfil"
            style={{ ['--profile-tab-count' as string]: PROFILE_VIP_FEED_ENABLED ? 5 : 4 }}
          >
            {PROFILE_VIP_FEED_ENABLED ? (
              <TabButton id="feed" current={tab} onSelect={setTab} icon="feed" label="Feed" />
            ) : null}
            <TabButton id="galeria" current={tab} onSelect={setTab} icon="grid" label="Galería" />
            <TabButton id="servicios" current={tab} onSelect={setTab} icon="services" label="Servicios" />
            <TabButton id="sobre" current={tab} onSelect={setTab} icon="user" label="Sobre mí" />
            <TabButton id="resenas" current={tab} onSelect={setTab} icon="star" label="Reseñas" />
          </div>

          {PROFILE_VIP_FEED_ENABLED && tab === 'feed' ? (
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
                    {PROFILE_VIP_FEED_ENABLED ? (
                      item.exclusive ? (
                        <span className="profile-tile-flag">{open ? 'VIP' : 'Exclusivo'}</span>
                      ) : (
                        <span className="profile-tile-flag is-public">Público</span>
                      )
                    ) : null}
                    {open || !PROFILE_VIP_FEED_ENABLED ? null : (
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

          {tab === 'servicios' ? (
            <ServicesPanel ad={ad} plan={plan} boosted={boosted} services={profile.services} />
          ) : null}

          {tab === 'sobre' ? <AboutPanel ad={ad} about={profile.about} /> : null}

          {tab === 'resenas' ? <ReviewsPanel ad={ad} reviews={profile.reviews} /> : null}
        </div>
      </div>

      {channel ? (
        <ChannelDialog ad={ad} channel={channel} titleId={channelTitleId} onClose={closeChannel} />
      ) : null}
      {post ? (
        <PostDialog
          ad={ad}
          post={post}
          titleId={postTitleId}
          vipFeedEnabled={PROFILE_VIP_FEED_ENABLED}
          onClose={closePost}
        />
      ) : null}
    </div>
  )
}

function channelLabel(channel: ChannelId) {
  return channel === 'whatsapp' ? 'WhatsApp' : 'Telegram'
}

function ChannelButton({
  channel,
  href,
  onUnavailable,
}: {
  channel: ChannelId
  href: string | null
  onUnavailable: () => void
}) {
  const label = channelLabel(channel)
  const className = `btn btn-channel btn-${channel}`
  if (href) {
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer">
        <Icon name={channel} size={18} />
        {label}
      </a>
    )
  }
  return (
    <button className={className} type="button" onClick={onUnavailable}>
      <Icon name={channel} size={18} />
      {label}
    </button>
  )
}

function ChannelDialog({
  ad,
  channel,
  titleId,
  onClose,
}: {
  ad: Ad
  channel: ChannelId
  titleId: string
  onClose: () => void
}) {
  const label = channelLabel(channel)
  const title = ad.demo ? 'Perfil de demostración' : `${label} no está configurado`
  return (
    <InfoDialog title={title} titleId={titleId} onClose={onClose}>
      {ad.demo ? (
        <p>
          {ad.name} es un perfil de demostración. El botón de {label} no abre un chat real ni comparte tus datos.
        </p>
      ) : (
        <p>
          Este anuncio publica el contacto por {contactLabel(ad.contactKind)}. El botón de {label} no abre un chat real
          ni comparte tus datos.
        </p>
      )}
    </InfoDialog>
  )
}

function ServicesPanel({
  ad,
  plan,
  boosted,
  services,
}: {
  ad: Ad
  plan: ReturnType<typeof planOf>
  boosted: boolean
  services: ProfileService[]
}) {
  return (
    <div className="profile-services" role="tabpanel" aria-label="Servicios">
      <section>
        <h2>Servicios</h2>
        <p className="profile-services-lead">
          Experiencias incluidas según la categoría y la modalidad de este anuncio. Tarifas, horarios y cobertura salen
          de la ficha publicada.
        </p>
        <ul className="service-list">
          {services.map((item) => (
            <li key={item.title} className="service-card">
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>Ficha del anuncio</h2>
        <dl className="attrs">
          {[
            ['Tarifa', `${cop(ad.price)} / ${unitLabel(ad.unit)}`],
            ['Modalidad', modalityLabel(ad.modality)],
            ['Disponibilidad', ad.availability || 'Con cita previa'],
            ['Ciudad', ad.city],
            ['Cobertura', ad.coverage || 'Por confirmar'],
            ['Categoría', categoryLabel(ad.category)],
            ['Plan', planLabel(plan)],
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
  )
}

function BookingCard({
  ad,
  whatsappHref,
  telegramHref,
  onUnavailable,
}: {
  ad: Ad
  whatsappHref: string | null
  telegramHref: string | null
  onUnavailable: (channel: ChannelId) => void
}) {
  return (
    <div className="booking-card">
      <p className="vip-kicker">Reserva</p>
      <p className="profile-rate">
        {cop(ad.price)} <span>/ {unitLabel(ad.unit)}</span>
      </p>
      <p className="meta">Anuncio activo · {ad.availability || 'Con cita previa'}</p>
      <div className="vip-booking-actions">
        <ChannelButton channel="whatsapp" href={whatsappHref} onUnavailable={() => onUnavailable('whatsapp')} />
        <ChannelButton channel="telegram" href={telegramHref} onUnavailable={() => onUnavailable('telegram')} />
        <Link className="btn btn-ghost" to={`/anuncio/${ad.id}`}>
          Ver ficha del anuncio
        </Link>
      </div>
    </div>
  )
}

function AboutPanel({ ad, about }: { ad: Ad; about: ProfileAbout }) {
  return (
    <div className="profile-about" role="tabpanel" aria-label="Sobre mí">
      <section>
        <h2>Sobre mí</h2>
        <div className="prose">
          {about.bio.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
      <section>
        <h2>Detalles</h2>
        <dl className="attrs">
          {about.facts.map((item) => (
            <div className="attr" key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section>
        <h2>Idiomas</h2>
        <ul className="profile-languages">
          {about.languages.map((language) => (
            <li key={language}>{language}</li>
          ))}
        </ul>
      </section>
      {ad.tags.length > 0 ? (
        <section>
          <h2>Etiquetas</h2>
          <p className="profile-about-lead">Toca una etiqueta para ver perfiles similares en Explorar.</p>
          <TagChips tags={ad.tags} />
        </section>
      ) : null}
    </div>
  )
}

function Stars({ value }: { value: number }) {
  const fill = Math.round(value)
  return (
    <span className="stars" aria-label={`${ratingText(value)} de 5`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} className={index < fill ? 'star is-on' : 'star'}>
          <Icon name="star" size={16} filled={index < fill} />
        </span>
      ))}
    </span>
  )
}

function ReviewsPanel({ ad, reviews }: { ad: Ad; reviews: ProfileReview[] }) {
  return (
    <div className="profile-reviews" role="tabpanel" aria-label="Reseñas">
      <section>
        <h2>Reseñas</h2>
        {reviews.length > 0 ? (
          <>
            <div className="profile-reviews-summary">
              <p className="profile-reviews-score">{ratingText(ad.rating)}</p>
              <div>
                <Stars value={ad.rating} />
                <p className="meta">
                  {ad.reviewCount} {ad.reviewCount === 1 ? 'reseña' : 'reseñas'}
                  {ad.demo ? ' · demostración' : ''}
                </p>
              </div>
            </div>
            <p className="profile-about-lead">
              Opiniones de ejemplo, coherentes con la calificación publicada en la ficha.
            </p>
            <ul className="review-list">
              {reviews.map((item) => (
                <li key={item.id}>
                  <figure className="review review-card">
                    <figcaption>
                      <strong>{item.author}</strong>
                      <span>
                        {ratingText(item.score)} de 5 · {item.dateLabel}
                      </span>
                    </figcaption>
                    <Stars value={item.score} />
                    <blockquote>{item.text}</blockquote>
                  </figure>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="meta">Todavía no hay reseñas. En esta versión solo el catálogo de demostración trae opiniones.</p>
        )}
      </section>
    </div>
  )
}

function VipCard({
  ad,
  monthly,
  bundle,
  exclusiveCount,
  vip,
  whatsappHref,
  telegramHref,
  onSubscribe,
  onLeave,
  onUnavailable,
}: {
  ad: Ad
  monthly: number
  bundle: number
  exclusiveCount: number
  vip: boolean
  whatsappHref: string | null
  telegramHref: string | null
  onSubscribe: () => void
  onLeave: () => void
  onUnavailable: (channel: ChannelId) => void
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
        <p className="vip-kicker">Reserva</p>
        <p className="profile-rate">
          {cop(ad.price)} <span>/ {unitLabel(ad.unit)}</span>
        </p>
        <p className="meta">Anuncio activo · {ad.availability || 'Con cita previa'}</p>
        <div className="vip-booking-actions">
          <ChannelButton channel="whatsapp" href={whatsappHref} onUnavailable={() => onUnavailable('whatsapp')} />
          <ChannelButton channel="telegram" href={telegramHref} onUnavailable={() => onUnavailable('telegram')} />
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
  icon: IconName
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
          Entendido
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
  vipFeedEnabled,
  onClose,
}: {
  ad: Ad
  post: ProfilePost
  titleId: string
  vipFeedEnabled: boolean
  onClose: () => void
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
            {vipFeedEnabled
              ? `${post.exclusive ? 'Publicación exclusiva VIP · demostración' : 'Publicación pública'} · ${post.comments} comentarios de demostración`
              : `Foto de la galería · ${post.dateLabel}`}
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
            <Link className="btn btn-ghost" to={`/anuncio/${ad.id}`}>
              Ver anuncio
            </Link>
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
