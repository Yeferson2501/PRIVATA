import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SLIDES } from '../lib/media'
import { easeInOutCubic, useReducedMotion } from '../lib/motion'

const WIPE_MS = 560

type Ring = { x: number; y: number; s: number }
type Wipe = { from: number; to: number }

const TONES = ['plum', 'peach', 'wine'] as const

const SPARKS = [
  { x: '16%', y: '26%', s: 7, c: 'rgba(255, 142, 114, 0.15)', d: '16s', delay: '-2s' },
  { x: '74%', y: '14%', s: 12, c: 'rgba(227, 13, 114, 0.14)', d: '19s', delay: '-8s' },
  { x: '86%', y: '38%', s: 6, c: 'rgba(255, 194, 168, 0.14)', d: '13s', delay: '-1s' },
  { x: '28%', y: '62%', s: 9, c: 'rgba(255, 77, 147, 0.12)', d: '21s', delay: '-6s' },
  { x: '54%', y: '20%', s: 5, c: 'rgba(255, 255, 255, 0.11)', d: '15s', delay: '-3s' },
  { x: '92%', y: '66%', s: 8, c: 'rgba(255, 142, 114, 0.13)', d: '17s', delay: '-11s' },
  { x: '8%', y: '46%', s: 6, c: 'rgba(227, 13, 114, 0.11)', d: '18s', delay: '-5s' },
  { x: '42%', y: '72%', s: 10, c: 'rgba(255, 142, 114, 0.12)', d: '22s', delay: '-9s' },
  { x: '64%', y: '48%', s: 5, c: 'rgba(255, 194, 168, 0.12)', d: '14s', delay: '-7s' },
]

function HeroAtmosphere({ tone, mark }: { tone: (typeof TONES)[number]; mark: string }) {
  return (
    <>
      <div className={`plane-scroll plane-far tone-${tone}`} data-hero-far aria-hidden="true">
        <div className="plane-shift plane-shift-far">
          <div className="plane-art">
            <div className="glow glow-a" />
            <div className="glow glow-b" />
            <div className="glow glow-c" />
            <div className="velvet" />
            <div className="horizon">
              <span /><span /><span /><span /><span /><span /><span />
            </div>
          </div>
        </div>
      </div>
      <div className="plane-scroll plane-mid" data-hero-mid aria-hidden="true">
        <div className="plane-shift plane-shift-mid">
          <div className="plane-art">
            <div className="editorial-grid" />
            <svg className="orbits" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">
              <circle cx="250" cy="430" r="210" fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1.15" />
              <circle cx="860" cy="360" r="270" fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="1.2" />
              <circle cx="860" cy="360" r="390" fill="none" stroke="rgba(255,77,147,0.28)" strokeWidth="1.05" />
              <path d="M60 150 H420" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              <path d="M760 640 H1160" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
              <path d="M150 90 V520" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              <path d="M1040 180 V700" stroke="rgba(255,77,147,0.22)" strokeWidth="1" />
            </svg>
            <div className="sparks">
              {SPARKS.map((spark) => (
                <span
                  key={`${spark.x}-${spark.y}`}
                  className="spark"
                  style={{
                    left: spark.x,
                    top: spark.y,
                    width: spark.s,
                    height: spark.s,
                    background: `radial-gradient(circle, ${spark.c}, transparent 72%)`,
                    animationDuration: spark.d,
                    animationDelay: spark.delay,
                  }}
                />
              ))}
            </div>
            <span className="hero-mark">{mark}</span>
          </div>
        </div>
      </div>
    </>
  )
}

function clearSlideMotion(node: HTMLElement | null) {
  if (!node) return
  node.style.maskImage = ''
  node.style.setProperty('-webkit-mask-image', '')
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
  const photoRefs = useRef<Array<HTMLDivElement | null>>([])
  const bandRefs = useRef<Array<HTMLDivElement | null>>([])
  const [index, setIndex] = useState(0)
  const [wipe, setWipe] = useState<Wipe | null>(null)
  const [ring, setRing] = useState<Ring>({ x: 70, y: 70, s: 140 })
  const indexRef = useRef(0)
  const wipeRef = useRef<Wipe | null>(null)
  const reduceRef = useRef(reduce)
  indexRef.current = index
  reduceRef.current = reduce

  const begin = useCallback((to: number) => {
    const from = wipeRef.current ? wipeRef.current.to : indexRef.current
    if (to === from) return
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
    if (!wipe) return
    const incoming = slideRefs.current[wipe.to]
    const inPhoto = photoRefs.current[wipe.to]
    const outPhoto = photoRefs.current[wipe.from]
    const band = bandRefs.current[wipe.to]
    slideRefs.current.forEach(clearSlideMotion)
    photoRefs.current.forEach((node) => {
      if (node) node.style.transform = ''
    })
    bandRefs.current.forEach((node) => {
      if (node) node.style.opacity = '0'
    })
    const hidden = 'linear-gradient(to left, transparent 0%, transparent 0%)'
    if (incoming) {
      incoming.style.maskImage = hidden
      incoming.style.setProperty('-webkit-mask-image', hidden)
    }
    const started = performance.now()
    let frame = 0
    const step = (now: number) => {
      const raw = Math.min(1, (now - started) / WIPE_MS)
      const p = easeInOutCubic(raw)
      const solid = p * 135 - 35
      const lead = p * 135
      const mask = `linear-gradient(to left, #000 ${solid}%, transparent ${lead}%)`
      if (incoming) {
        incoming.style.maskImage = mask
        incoming.style.setProperty('-webkit-mask-image', mask)
      }
      if (inPhoto) inPhoto.style.transform = `scale(${1.035 - p * 0.035}) translate3d(${(1 - p) * 0.8}%, 0, 0)`
      if (outPhoto) outPhoto.style.transform = `scale(${1 + p * 0.02}) translate3d(${-p * 0.6}%, 0, 0)`
      if (band) {
        band.style.left = `${100 - (solid + lead) / 2}%`
        band.style.opacity = raw > 0.04 && raw < 0.96 ? '1' : '0'
      }
      if (raw < 1) {
        frame = requestAnimationFrame(step)
        return
      }
      clearSlideMotion(incoming)
      if (inPhoto) inPhoto.style.transform = ''
      if (outPhoto) outPhoto.style.transform = ''
      if (band) band.style.opacity = '0'
      indexRef.current = wipe.to
      wipeRef.current = null
      setIndex(wipe.to)
      setWipe(null)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [wipe])

  useEffect(() => {
    if (reduce || wipe || paused) return
    const timer = window.setTimeout(() => begin((indexRef.current + 1) % SLIDES.length), 5500)
    return () => window.clearTimeout(timer)
  }, [begin, index, paused, reduce, wipe])

  useEffect(() => {
    const visual = visualRef.current
    if (!visual || reduce) return
    let frame = 0
    const apply = () => {
      frame = 0
      const y = window.scrollY
      const vh = window.innerHeight || 1
      const low = visual.querySelector<HTMLElement>('[data-hero-mist="low"]')
      const high = visual.querySelector<HTMLElement>('[data-hero-mist="high"]')
      const rail = visual.querySelector<HTMLElement>('[data-hero-rail]')
      visual.querySelectorAll<HTMLElement>('[data-hero-far]').forEach((node) => {
        node.style.transform = `translate3d(0, ${y * 0.14}px, 0)`
      })
      visual.querySelectorAll<HTMLElement>('[data-hero-mid]').forEach((node) => {
        node.style.transform = `translate3d(0, ${y * 0.26}px, 0)`
      })
      visual.querySelectorAll<HTMLElement>('[data-hero-photo]').forEach((node) => {
        node.style.transform = `translate3d(0, ${y * 0.38}px, 0)`
      })
      if (low) {
        const grow = 1 + Math.min(y / vh, 1) * 0.28
        low.style.transform = `translate3d(0, ${-y * 0.38}px, 0) scale(${grow})`
      }
      if (high) high.style.opacity = String(Math.min(1, y / (vh * 0.5)))
      if (rail) rail.style.opacity = String(1 - Math.min(1, y / (vh * 0.5)))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply)
    }
    apply()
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
    const onMove = (event: PointerEvent) => {
      const rect = visual.getBoundingClientRect()
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      visual.style.setProperty('--mx', x.toFixed(4))
      visual.style.setProperty('--my', y.toFixed(4))
    }
    visual.addEventListener('pointermove', onMove)
    return () => visual.removeEventListener('pointermove', onMove)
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
    <div className="hero-visual" ref={visualRef}>
      <div className="hero-stack" data-hero-stack>
        {SLIDES.map((item, slideIndex) => {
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
              <HeroAtmosphere tone={TONES[slideIndex] ?? 'plum'} mark={`0${slideIndex + 1}`} />
              <div className="slide-media">
                <div className="photo-scroll" data-hero-photo>
                  <div className="photo-parallax">
                    <div
                      className="photo-ken"
                      ref={(node) => {
                        photoRefs.current[slideIndex] = node
                      }}
                    >
                      <div className="photo-frame" data-shot={slideIndex + 1}>
                        <img src={item.image} alt="" style={{ objectPosition: item.position }} />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="slide-grade" />
              </div>
              <HeroTitle lines={item.lines} />
              <div
                className="wipe-band"
                ref={(node) => {
                  bandRefs.current[slideIndex] = node
                }}
              />
            </div>
          )
        })}
      </div>

      <div className="mist-anchor" data-hero-mist="low">
        <div className="mist-cloud mist-low" />
      </div>
      <div className="mist-anchor mist-high-anchor" data-hero-mist="high">
        <div className="mist-cloud mist-high" />
      </div>
      <div className="hero-fade" />

      <div className="rail" data-hero-rail>
        <div className="rail-copy" style={{ top: ring.y }}>
          <span className="rail-bar" aria-hidden="true" />
          <div className="rail-caption" key={slide.id}>
            <p className="rail-kicker">{slide.kicker}</p>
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
          <p className="rail-kicker">{slide.kicker}</p>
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
