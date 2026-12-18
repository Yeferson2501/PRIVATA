import { useLayoutEffect, useRef, useState } from 'react'

const TEXT =
  'Creamos un espacio exclusivo donde la discreción, la autenticidad y la elegancia se encuentran. Cada conexión está diseñada para ofrecer experiencias reales y seguras en toda Colombia.'

const ACCENT = new Set(['discreción,', 'autenticidad', 'elegancia', 'reales', 'seguras'])

export function Manifesto() {
  const ref = useRef<HTMLParagraphElement>(null)
  const words = TEXT.split(/\s+/)
  const [lit, setLit] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? words.length : 0,
  )

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setLit(words.length)
      return
    }
    let frame = 0
    const update = () => {
      frame = 0
      const rect = node.getBoundingClientRect()
      const view = window.innerHeight || 1
      const progress = Math.min(1, Math.max(0, (view * 0.82 - rect.top) / (view * 0.5 + rect.height)))
      setLit(Math.round(progress * words.length))
    }
    const onScroll = () => {
      if (frame) return
      frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [words.length])

  return (
    <p ref={ref} className="manifesto">
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className={index < lit ? (ACCENT.has(word) ? 'lit accent' : 'lit') : undefined}>
          {word}{' '}
        </span>
      ))}
    </p>
  )
}
