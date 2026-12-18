import { createContext, useCallback, useContext, useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { easeInOutCubic, useReducedMotion } from '../lib/motion'

export type Flight = {
  id: string
  src: string
  position: string
  from: DOMRect
  to: DOMRect | null
}

type FlightValue = {
  flight: Flight | null
  start: (next: Omit<Flight, 'to'>) => void
  land: (to: DOMRect) => void
  clear: () => void
}

const FlightContext = createContext<FlightValue | null>(null)

export function FlightProvider({ children }: { children: ReactNode }) {
  const [flight, setFlight] = useState<Flight | null>(null)
  const start = useCallback((next: Omit<Flight, 'to'>) => {
    setFlight({ ...next, to: null })
  }, [])
  const land = useCallback((to: DOMRect) => {
    setFlight((current) => (current && !current.to ? { ...current, to } : current))
  }, [])
  const clear = useCallback(() => setFlight(null), [])
  const value = { flight, start, land, clear }
  return (
    <FlightContext.Provider value={value}>
      {children}
      <FlightOverlay />
    </FlightContext.Provider>
  )
}

export function useFlight() {
  const context = useContext(FlightContext)
  if (!context) throw new Error('useFlight debe usarse dentro de FlightProvider')
  return context
}

function FlightOverlay() {
  const { flight, clear } = useFlight()
  const reduce = useReducedMotion()
  const [style, setStyle] = useState<CSSProperties | null>(null)

  useEffect(() => {
    if (!flight) {
      setStyle(null)
      return
    }
    if (!flight.to || reduce) {
      if (reduce) clear()
      setStyle({
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.width,
        height: flight.from.height,
        borderRadius: 12,
      })
      return
    }
    const from = flight.from
    const to = flight.to
    const started = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const raw = Math.min(1, (now - started) / 900)
      const p = easeInOutCubic(raw)
      setStyle({
        left: from.left + (to.left - from.left) * p,
        top: from.top + (to.top - from.top) * p,
        width: from.width + (to.width - from.width) * p,
        height: from.height + (to.height - from.height) * p,
        borderRadius: 12 + (18 - 12) * p,
      })
      if (raw < 1) frame = requestAnimationFrame(tick)
      else clear()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [flight, reduce, clear])

  if (!flight || !style) return null
  return <img className="flight-photo" src={flight.src} alt="" style={{ ...style, objectPosition: flight.position }} />
}
