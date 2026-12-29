import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { SALON, SLIDES } from '../lib/media'
import { easeInOutQuint, lerp, useReducedMotion } from '../lib/motion'

const AUTO_MS = 4000
const TRANSITION_MS = 920
const LERP_SCROLL = 0.16
const LERP_POINTER = 0.14
const LERP_EPS = 0.0008

type Wipe = { from: number; to: number }

type Cast = {
  photo: HTMLElement | null
  title: HTMLElement | null
}

function castOf(slide: HTMLElement | null): Cast {
  return {
    photo: slide?.querySelector<HTMLElement>('[data-model]') ?? null,
    title: slide?.querySelector<HTMLElement>('.hero-title') ?? null,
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

function clearMotion(node: HTMLElement | null) {
  if (!node) return
  node.style.opacity = ''
  node.style.visibility = ''
}

function clearCast(cast: Cast) {
  clearMotion(cast.photo)
  clearMotion(cast.title)
}

function segment(p: number, start: number, end: number) {
  if (p <= start) return 0
  if (p >= end) return 1
  return (p - start) / (end - start)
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
  const [copyTop, setCopyTop] = useState(70)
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

  useEffect(() => {
    const warm = () => {
      for (const slide of SLIDES.slice(1)) {
        const image = new Image()
        image.decoding = 'async'
        image.srcset = slide.imageSrcSet
        image.sizes = slide.imageSizes
        image.src = slide.image
      }
    }
    const idle = window.requestIdleCallback
    if (typeof idle === 'function') {
      const id = idle(warm, { timeout: 1600 })
      return () => window.cancelIdleCallback(id)
    }
    const timer = window.setTimeout(warm, 700)
    return () => window.clearTimeout(timer)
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
    fade(outgoing.title, 1)
    paint(incoming.photo, 0)
    fade(incoming.title, 0)

    const started = performance.now()
    let frame = 0
    const step = (now: number) => {
      const raw = Math.min(1, (now - started) / TRANSITION_MS)
      const modelOut = easeInOutQuint(segment(raw, 0, 0.42))
      const modelIn = easeInOutQuint(segment(raw, 0.5, 1))
      const copyOut = easeInOutQuint(segment(raw, 0, 0.28))
      const copyIn = easeInOutQuint(segment(raw, 0.46, 0.78))

      paint(outgoing.photo, 1 - modelOut)
      paint(incoming.photo, modelIn)
      fade(outgoing.title, 1 - copyOut)
      fade(incoming.title, copyIn)

      if (raw < 1) {
        frame = requestAnimationFrame(step)
        return
      }

      paint(outgoing.photo, 0)
      fade(outgoing.title, 0)
      paint(incoming.photo, 1)
      fade(incoming.title, 1)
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
    const photos = [...visual.querySelectorAll<HTMLElement>('[data-hero-photo]')]
    const rail = visual.querySelector<HTMLElement>('[data-hero-rail]')
    const compact = window.matchMedia('(max-width: 1000px)')
    let frame = 0
    let current = window.scrollY
    let target = current
    let visible = true
    const factors = () => (compact.matches ? { far: 0.028, photo: 0.012 } : { far: 0.05, photo: 0.02 })
    const apply = (y: number) => {
      const depth = factors()
      const vh = window.innerHeight || 1
      visual.style.setProperty('--sy', `${y.toFixed(2)}px`)
      for (const node of far) node.style.transform = `translate3d(0, ${(y * depth.far).toFixed(2)}px, 0)`
      for (const node of photos) node.style.transform = `translate3d(0, ${(y * depth.photo).toFixed(2)}px, 0)`
      if (rail) rail.style.opacity = String(1 - Math.min(1, y / (vh * 0.5)))
    }
    const tick = () => {
      if (!visible || document.hidden) {
        frame = 0
        return
      }
      current = lerp(current, target, LERP_SCROLL)
      if (Math.abs(target - current) < 0.08) current = target
      apply(current)
      frame = current === target ? 0 : requestAnimationFrame(tick)
    }
    const start = () => {
      if (!visible || document.hidden) return
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onScroll = () => {
      target = window.scrollY
      start()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting)
        if (visible) {
          target = window.scrollY
          start()
        } else if (frame) {
          cancelAnimationFrame(frame)
          frame = 0
        }
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(visual)
    apply(current)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', start)
    compact.addEventListener('change', onScroll)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', start)
      compact.removeEventListener('change', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [reduce])

  useEffect(() => {
    const visual = visualRef.current
    if (!visual || reduce) return
    const fine = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1001px)')
    if (!fine.matches) return
    let frame = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let visible = true
    const write = () => {
      visual.style.setProperty('--mx', cx.toFixed(4))
      visual.style.setProperty('--my', cy.toFixed(4))
    }
    const tick = () => {
      if (!visible || document.hidden) {
        frame = 0
        return
      }
      cx = lerp(cx, tx, LERP_POINTER)
      cy = lerp(cy, ty, LERP_POINTER)
      if (Math.abs(tx - cx) < LERP_EPS) cx = tx
      if (Math.abs(ty - cy) < LERP_EPS) cy = ty
      write()
      frame = cx === tx && cy === ty ? 0 : requestAnimationFrame(tick)
    }
    const start = () => {
      if (!visible || document.hidden) return
      if (!frame) frame = requestAnimationFrame(tick)
    }
    const onMove = (event: PointerEvent) => {
      if (!visible || event.pointerType === 'touch') return
      const rect = visual.getBoundingClientRect()
      if (rect.bottom <= 0 || rect.top >= window.innerHeight || rect.width < 1 || rect.height < 1) return
      const nx = (event.clientX - rect.left) / rect.width - 0.5
      const ny = (event.clientY - rect.top) / rect.height - 0.5
      tx = Math.max(-0.5, Math.min(0.5, nx))
      ty = Math.max(-0.5, Math.min(0.5, ny))
      start()
    }
    const onLeave = () => {
      tx = 0
      ty = 0
      start()
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = Boolean(entry?.isIntersecting)
        if (visible) start()
        else {
          tx = 0
          ty = 0
          if (frame) {
            cancelAnimationFrame(frame)
            frame = 0
          }
        }
      },
      { rootMargin: '80px 0px' },
    )
    observer.observe(visual)
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', start)
    const onFine = () => {
      if (!fine.matches) {
        tx = 0
        ty = 0
        cx = 0
        cy = 0
        write()
      }
    }
    fine.addEventListener('change', onFine)
    return () => {
      observer.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', start)
      fine.removeEventListener('change', onFine)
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
      const thumbTop = shown * (idle + gap) + active / 2
      const railBox = root.parentElement?.getBoundingClientRect()
      const skyTop = 132
      setRing({
        x: active / 2,
        y: thumbTop,
        s: active,
      })
      setCopyTop(railBox ? skyTop - railBox.top + 21 : thumbTop)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [shown])

  const slide = SLIDES[shown] ?? SLIDES[0]

  return (
    <div className="hero-visual" ref={visualRef} data-scene={slide.id} data-auto={AUTO_MS}>
      <div className="hero-salon" aria-hidden="true">
        <div className="plane-scroll" data-hero-far>
          <div className="plane-shift plane-shift-far">
            <div className="salon-plane">
              <img
                className="salon-bg"
                src={SALON.src}
                srcSet={SALON.srcSet}
                sizes={SALON.sizes}
                alt=""
                width={SALON.width}
                height={SALON.height}
                decoding="async"
                fetchPriority="high"
              />
            </div>
          </div>
        </div>
      </div>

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
              <div className="slide-media">
                <div className="photo-scroll" data-hero-photo>
                  <div className="photo-parallax">
                    <div className="salon-plane">
                      <div className="photo-frame" data-shot={slideIndex + 1} data-model>
                        <img
                          src={item.image}
                          srcSet={item.imageSrcSet}
                          sizes={item.imageSizes}
                          alt=""
                          width={item.width}
                          height={item.height}
                          decoding="async"
                          fetchPriority={slideIndex === 0 ? 'high' : 'low'}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <HeroTitle lines={item.lines} />
            </div>
          )
        })}
      </div>

      <div className="hero-copy-scrim" aria-hidden="true" />
      <div className="hero-fade" />

      <div className="rail" data-hero-rail>
        <div className="rail-copy" style={{ top: copyTop }}>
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
              <img src={item.thumb} alt="" width={400} height={400} />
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
