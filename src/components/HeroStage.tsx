import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SLIDES } from '../lib/media'
import { easeInOutQuint, lerp, useReducedMotion } from '../lib/motion'

const AUTO_MS = 4000
const TRANSITION_MS = 1120
const LERP_SCROLL = 0.16
const LERP_POINTER = 0.14
const LERP_EPS = 0.0008

type Wipe = { from: number; to: number }

const TONES = ['plum', 'peach', 'wine'] as const

const SCENES = [
  { tone: TONES[0], city: 'Bogotá' },
  { tone: TONES[1], city: 'Medellín' },
  { tone: TONES[2], city: 'Cartagena' },
] as const

type Cast = {
  atmo: HTMLElement | null
  far: HTMLElement | null
  mid: HTMLElement | null
  accent: HTMLElement | null
  drift: HTMLElement | null
  photo: HTMLElement | null
  title: HTMLElement | null
  dossier: HTMLElement | null
}

function castOf(slide: HTMLElement | null): Cast {
  const pick = (selector: string) => slide?.querySelector<HTMLElement>(selector) ?? null
  return {
    atmo: pick('[data-atmo]'),
    far: pick('[data-plane="far"]'),
    mid: pick('[data-plane="mid"]'),
    accent: pick('[data-plane="accent"]'),
    drift: pick('[data-plane="photo"]'),
    photo: pick('[data-model]'),
    title: pick('.hero-title'),
    dossier: pick('.dossier'),
  }
}

function paint(node: HTMLElement | null, opacity: number) {
  if (!node) return
  const gone = opacity <= 0.001
  node.style.opacity = gone ? '0' : opacity.toFixed(4)
  node.style.visibility = gone ? 'hidden' : 'visible'
}

function fade(node: HTMLElement | null, opacity: number) {
  if (!node) return
  node.style.opacity = opacity <= 0.001 ? '0' : opacity.toFixed(4)
}

function drift(node: HTMLElement | null, amount: number, progress: number, dir: number, lift: number) {
  if (!node) return
  node.style.setProperty('--dx', (dir * amount * progress).toFixed(3))
  node.style.setProperty('--dy', (dir * amount * lift * progress).toFixed(3))
}

function clearMotion(node: HTMLElement | null) {
  if (!node) return
  node.style.opacity = ''
  node.style.visibility = ''
  node.style.removeProperty('--dx')
  node.style.removeProperty('--dy')
  node.style.removeProperty('--ds')
}

function clearCast(cast: Cast) {
  for (const node of Object.values(cast)) clearMotion(node)
}

function segment(p: number, start: number, end: number) {
  if (p <= start) return 0
  if (p >= end) return 1
  return (p - start) / (end - start)
}

function HeroAtmosphere({ tone }: { tone: (typeof TONES)[number] }) {
  return (
    <div className="atmo" data-atmo>
      <div className={`plate tone-${tone}`} />
    </div>
  )
}

function HeroTitle({ lines }: { lines: [string, string] }) {
  let count = 0
  return (
    <h1 className="hero-title">
      {lines.map((line) => (
        <span className="hero-line" key={line}>
          {line.split(' ').map((word, wordIndex, words) => {
            const delay = count * 0.08
            count += 1
            return (
              <span className="hero-word" key={`${line}-${count}`}>
                <span style={{ animationDelay: `${delay}s` }}>{word}{wordIndex < words.length - 1 ? ' ' : ''}</span>
              </span>
            )
          })}
        </span>
      ))}
    </h1>
  )
}

export function HeroStage({ paused }: { paused: boolean }) {
  const reduce = useReducedMotion()
  const visualRef = useRef<HTMLDivElement>(null)
  const railRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<Array<HTMLDivElement | null>>([])
  const [index, setIndex] = useState(0)
  const [wipe, setWipe] = useState<Wipe | null>(null)
  const [ring, setRing] = useState({ x: 70, y: 70, s: 140 })
  const [clock, setClock] = useState(0)
  const indexRef = useRef(0)
  const wipeRef = useRef<Wipe | null>(null)
  const reduceRef = useRef(reduce)
  indexRef.current = index
  reduceRef.current = reduce

  const begin = useCallback((to: number) => {
    const from = wipeRef.current ? wipeRef.current.to : indexRef.current
    if (to === from || to < 0 || to >= SLIDES.length) return
    setClock((value) => value + 1)
    if (reduceRef.current) {
      wipeRef.current = null
      indexRef.current = to
      setWipe(null)
      setIndex(to)
      return
    }
    const next = { from, to }
    wipeRef.current = next
    setWipe(next)
  }, [])

  useLayoutEffect(() => {
    const slides = slideRefs.current
    if (!wipe) {
      slides.forEach((slide) => clearCast(castOf(slide)))
      return
    }

    const outgoing = castOf(slides[wipe.from] ?? null)
    const incoming = castOf(slides[wipe.to] ?? null)
    slides.forEach((slide) => clearCast(castOf(slide)))
    paint(outgoing.photo, 1)
    paint(outgoing.atmo, 1)
    fade(outgoing.title, 1)
    fade(outgoing.dossier, 1)
    paint(incoming.photo, 0)
    paint(incoming.atmo, 0)
    fade(incoming.title, 0)
    fade(incoming.dossier, 0)

    const started = performance.now()
    let frame = 0
    const step = (now: number) => {
      const raw = Math.min(1, (now - started) / TRANSITION_MS)
      const travel = easeInOutQuint(raw)
      const modelOut = easeInOutQuint(segment(raw, 0, 0.26))
      const modelIn = easeInOutQuint(segment(raw, 0.3, 0.94))
      const atmoOut = easeInOutQuint(segment(raw, 0.18, 0.7))
      const atmoIn = easeInOutQuint(segment(raw, 0.14, 0.66))
      const copyOut = easeInOutQuint(segment(raw, 0, 0.22))
      const copyIn = easeInOutQuint(segment(raw, 0.24, 0.58))

      paint(outgoing.photo, modelOut >= 1 ? 0 : (1 - modelOut) ** 2)
      paint(incoming.photo, modelIn)
      paint(outgoing.atmo, 1 - atmoOut)
      paint(incoming.atmo, atmoIn)
      fade(outgoing.title, 1 - copyOut)
      fade(outgoing.dossier, 1 - copyOut)
      fade(incoming.title, copyIn)
      fade(incoming.dossier, copyIn)

      drift(outgoing.far, 2.6, travel, -1, 0.32)
      drift(outgoing.mid, 6.4, travel, -1, 0.4)
      drift(outgoing.accent, 10.8, travel, -1, 0.48)
      drift(outgoing.drift, 14, modelOut, -1, 0.2)
      if (outgoing.drift) outgoing.drift.style.setProperty('--ds', (1 + modelOut * 0.05).toFixed(4))

      const arrive = 1 - travel
      drift(incoming.far, 2.6, arrive, 1, 0.32)
      drift(incoming.mid, 6.4, arrive, 1, 0.4)
      drift(incoming.accent, 10.8, arrive, 1, 0.48)
      drift(incoming.drift, 14, 1 - modelIn, 1, 0.18)
      if (incoming.drift) incoming.drift.style.setProperty('--ds', (1 + (1 - modelIn) * 0.06).toFixed(4))

      if (raw < 1) {
        frame = requestAnimationFrame(step)
        return
      }

      paint(outgoing.photo, 0)
      fade(outgoing.title, 0)
      fade(outgoing.dossier, 0)
      paint(incoming.photo, 1)
      paint(incoming.atmo, 1)
      fade(incoming.title, 1)
      fade(incoming.dossier, 1)
      drift(incoming.far, 2.6, 0, 1, 0.32)
      drift(incoming.mid, 6.4, 0, 1, 0.4)
      drift(incoming.accent, 10.8, 0, 1, 0.48)
      drift(incoming.drift, 14, 0, 1, 0.18)
      if (incoming.drift) incoming.drift.style.setProperty('--ds', '1')
      indexRef.current = wipe.to
      wipeRef.current = null
      setIndex(wipe.to)
      setWipe(null)
    }

    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [wipe])

  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => begin((indexRef.current + 1) % SLIDES.length), AUTO_MS)
    return () => window.clearTimeout(timer)
  }, [begin, clock, paused])

  useEffect(() => {
    const visual = visualRef.current
    if (!visual || reduce) return
    const far = [...visual.querySelectorAll<HTMLElement>('[data-hero-far]')]
    const mid = [...visual.querySelectorAll<HTMLElement>('[data-hero-mid]')]
    const accent = [...visual.querySelectorAll<HTMLElement>('[data-hero-accent]')]
    const photos = [...visual.querySelectorAll<HTMLElement>('[data-hero-photo]')]
    const low = visual.querySelector<HTMLElement>('[data-hero-mist="low"]')
    const high = visual.querySelector<HTMLElement>('[data-hero-mist="high"]')
    const rail = visual.querySelector<HTMLElement>('[data-hero-rail]')
    let frame = 0
    let current = window.scrollY
    let target = current
    const apply = (y: number) => {
      const vh = window.innerHeight || 1
      visual.style.setProperty('--sy', `${y.toFixed(2)}px`)
      for (const node of far) node.style.transform = `translate3d(0, ${(y * 0.16).toFixed(2)}px, 0)`
      for (const node of mid) node.style.transform = `translate3d(0, ${(y * 0.3).toFixed(2)}px, 0)`
      for (const node of accent) node.style.transform = `translate3d(0, ${(y * 0.46).toFixed(2)}px, 0)`
      for (const node of photos) node.style.transform = `translate3d(0, ${(y * 0.4).toFixed(2)}px, 0)`
      if (low) {
        const grow = 1 + Math.min(y / vh, 1) * 0.28
        low.style.transform = `translate3d(0, ${(-y * 0.38).toFixed(2)}px, 0) scale(${grow.toFixed(4)})`
      }
      if (high) high.style.opacity = String(Math.min(1, y / (vh * 0.5)))
      if (rail) rail.style.opacity = String(1 - Math.min(1, y / (vh * 0.5)))
    }
    const tick = () => {
      current = lerp(current, target, LERP_SCROLL)
      if (Math.abs(target - current) < 0.08) current = target
      apply(current)
      frame = current === target ? 0 : requestAnimationFrame(tick)
    }
    const onScroll = () => {
      target = window.scrollY
      if (!frame) frame = requestAnimationFrame(tick)
    }
    apply(current)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [reduce])

  useEffect(() => {
    const visual = visualRef.current
    if (!visual || reduce) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    if (!fine) return
    let frame = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    const write = () => {
      visual.style.setProperty('--mx', cx.toFixed(4))
      visual.style.setProperty('--my', cy.toFixed(4))
    }
    const tick = () => {
      cx = lerp(cx, tx, LERP_POINTER)
      cy = lerp(cy, ty, LERP_POINTER)
      if (Math.abs(tx - cx) < LERP_EPS) cx = tx
      if (Math.abs(ty - cy) < LERP_EPS) cy = ty
      write()
      frame = cx === tx && cy === ty ? 0 : requestAnimationFrame(tick)
    }
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onMove = (event: PointerEvent) => {
      const rect = visual.getBoundingClientRect()
      tx = (event.clientX - rect.left) / rect.width - 0.5
      ty = (event.clientY - rect.top) / rect.height - 0.5
      start()
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      start()
    }
    visual.addEventListener('pointermove', onMove)
    visual.addEventListener('pointerleave', onLeave)
    return () => {
      visual.removeEventListener('pointermove', onMove)
      visual.removeEventListener('pointerleave', onLeave)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [reduce])

  const shown = wipe ? wipe.to : index

  useLayoutEffect(() => {
    const root = railRef.current
    if (!root) return
    const measure = () => {
      const style = getComputedStyle(root)
      const idle = parseFloat(style.getPropertyValue('--thumb')) || 72
      const active = parseFloat(style.getPropertyValue('--thumb-active')) || 140
      const gap = parseFloat(style.getPropertyValue('--thumb-gap')) || 16
      setRing({
        x: active / 2,
        y: shown * (idle + gap) + active / 2,
        s: active,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [shown])

  const slide = SLIDES[shown] ?? SLIDES[0]

  return (
    <div className="hero-visual" ref={visualRef} data-scene={slide.id} data-auto={AUTO_MS}>
      <div className="hero-stack" data-hero-stack>
        {SLIDES.map((item, slideIndex) => {
          const sceneItem = SCENES[slideIndex] ?? SCENES[0]
          const live = wipe ? wipe.to === slideIndex : index === slideIndex
          const out = wipe?.from === slideIndex
          const className = ['slide', live ? 'is-live' : '', out ? 'is-out' : '', wipe && wipe.to === slideIndex ? 'is-wiping' : '']
            .filter(Boolean)
            .join(' ')
          return (
            <div
              key={item.id}
              className={className}
              ref={(node) => {
                slideRefs.current[slideIndex] = node
              }}
              aria-hidden={!live}
            >
              <HeroAtmosphere tone={sceneItem.tone} />
              <aside className={`dossier dossier-${slideIndex}`}>
                <p className="dossier-city">{sceneItem.city}</p>
              </aside>
              <div className="slide-media">
                <div className="photo-scroll" data-hero-photo>
                  <div className="photo-parallax">
                    <div className="photo-drift" data-plane="photo">
                      <div className="photo-ken" data-model>
                        <div className="photo-frame" data-shot={slideIndex + 1}>
                          <img src={item.image} alt="" style={{ objectPosition: item.position }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="slide-grade" />
              </div>
              <HeroTitle lines={item.lines} />
            </div>
          )
        })}
      </div>

      <div className="hero-fade" />

      <div className="rail" data-hero-rail>
        <div className="rail-copy" style={{ top: ring.y }}>
          <span className="rail-bar" aria-hidden="true" />
          <div className="rail-caption" key={slide.id}>
            <p>{slide.caption}</p>
          </div>
        </div>
        <div className="rail-thumbs" ref={railRef}>
          <span
            className="ring ring-a"
            style={{ left: ring.x, top: ring.y, width: ring.s + 36, height: ring.s + 36 }}
          />
          <span
            className="ring ring-b"
            style={{ left: ring.x, top: ring.y, width: ring.s + 78, height: ring.s + 78 }}
          />
          {SLIDES.map((item, slideIndex) => (
            <button
              key={item.id}
              type="button"
              className={slideIndex === shown ? 'thumb is-active' : 'thumb'}
              aria-label={`Ver escena: ${item.lines.join(' ')}`}
              aria-current={slideIndex === shown}
              onClick={() => begin(slideIndex)}
            >
              <img src={item.thumb} alt="" />
            </button>
          ))}
        </div>
      </div>

      <div className="hero-mobile">
        <div className="rail-caption" key={`m-${slide.id}`}>
          <p>{slide.caption}</p>
        </div>
        <div className="dots" role="tablist" aria-label="Escenas">
          {SLIDES.map((item, slideIndex) => (
            <button
              key={item.id}
              type="button"
              className={slideIndex === shown ? 'dot is-active' : 'dot'}
              aria-label={item.lines.join(' ')}
              aria-selected={slideIndex === shown}
              role="tab"
              onClick={() => begin(slideIndex)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
