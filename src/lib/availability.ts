import type { Ad } from '../types'

const DAY_INDEX: Record<string, number> = {
  domingo: 0,
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
}

const CITY_COORDS: Record<string, { lat: number; lng: number }> = {
  Bogotá: { lat: 4.711, lng: -74.0721 },
  Medellín: { lat: 6.2442, lng: -75.5812 },
  Cali: { lat: 3.4516, lng: -76.532 },
  Barranquilla: { lat: 10.9685, lng: -74.7813 },
  Cartagena: { lat: 10.391, lng: -75.4794 },
  Bucaramanga: { lat: 7.1193, lng: -73.1227 },
}

function fold(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function bogotaNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Bogota',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(now)
  const weekday = parts.find((part) => part.type === 'weekday')?.value ?? 'Sun'
  const hour = Number(parts.find((part) => part.type === 'hour')?.value ?? '0')
  const minute = Number(parts.find((part) => part.type === 'minute')?.value ?? '0')
  const dayMap: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
  return { day: dayMap[weekday] ?? now.getDay(), minutes: hour * 60 + minute }
}

function dayInRange(day: number, start: number, end: number) {
  if (start <= end) return day >= start && day <= end
  return day >= start || day <= end
}

function parseDays(text: string): number[] | null {
  if (text.includes('todos los dias')) return [0, 1, 2, 3, 4, 5, 6]
  const range = text.match(
    /(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\s+a\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado)/,
  )
  if (range) {
    const start = DAY_INDEX[range[1]]
    const end = DAY_INDEX[range[2]]
    return [0, 1, 2, 3, 4, 5, 6].filter((day) => dayInRange(day, start, end))
  }
  const pair = text.match(
    /(domingo|lunes|martes|miercoles|jueves|viernes|sabado)\s+y\s+(domingo|lunes|martes|miercoles|jueves|viernes|sabado)/,
  )
  if (pair) return [DAY_INDEX[pair[1]], DAY_INDEX[pair[2]]]
  const found = Object.keys(DAY_INDEX).filter((name) => text.includes(name))
  if (found.length > 0) return found.map((name) => DAY_INDEX[name])
  return null
}

function parseClock(raw: string): number | null {
  const text = fold(raw)
  if (text === '12 m' || text === '12m' || text.startsWith('12 m')) return 12 * 60
  const match = text.match(/(\d{1,2})(?::(\d{2}))?\s*(a\.?\s*m\.?|p\.?\s*m\.?)?/)
  if (!match) return null
  let hour = Number(match[1])
  const minute = Number(match[2] ?? '0')
  const meridiem = match[3]?.replace(/\s|\./g, '') ?? ''
  if (meridiem.startsWith('p') && hour < 12) hour += 12
  if (meridiem.startsWith('a') && hour === 12) hour = 0
  if (!meridiem && hour === 12 && text.includes('m')) return 12 * 60 + minute
  if (hour > 23 || minute > 59) return null
  return hour * 60 + minute
}

function inWindow(now: number, start: number, end: number) {
  if (start === end) return true
  if (start < end) return now >= start && now < end
  return now >= start || now < end
}

function parseHours(text: string): { start: number; end: number } | null {
  if (text.includes('noche completa')) return { start: 20 * 60, end: 6 * 60 }
  if (text.includes('tarde y noche')) return { start: 14 * 60, end: 23 * 60 }
  const range = text.match(
    /(\d{1,2}(?::\d{2})?\s*(?:a\.?\s*m\.?|p\.?\s*m\.?|m\.?)?)\s*[–-]\s*(\d{1,2}(?::\d{2})?\s*(?:a\.?\s*m\.?|p\.?\s*m\.?|m\.?)?)/,
  )
  if (range) {
    const start = parseClock(range[1])
    const end = parseClock(range[2])
    if (start != null && end != null) return { start, end }
  }
  const from = text.match(/desde las\s+(\d{1,2}(?::\d{2})?\s*(?:a\.?\s*m\.?|p\.?\s*m\.?)?)/)
  if (from) {
    const start = parseClock(from[1])
    if (start != null) return { start, end: 6 * 60 }
  }
  return null
}

/** Perfil activo cuyo horario publicado cubre este momento en Colombia. */
export function isAvailableNow(ad: Pick<Ad, 'availability'>, now = new Date()) {
  const text = fold(ad.availability || '')
  if (!text) return true
  if (text.includes('con agenda') || /minimo\s+\w+\s+dias/.test(text)) return false
  const { day, minutes } = bogotaNow(now)
  const days = parseDays(text)
  if (days && !days.includes(day)) return false
  const hours = parseHours(text)
  if (hours && !inWindow(minutes, hours.start, hours.end)) return false
  return true
}

function toRad(value: number) {
  return (value * Math.PI) / 180
}

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export function nearestCity(lat: number, lng: number) {
  let best = 'Bogotá'
  let bestDistance = Number.POSITIVE_INFINITY
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    const distance = distanceKm({ lat, lng }, coords)
    if (distance < bestDistance) {
      best = city
      bestDistance = distance
    }
  }
  return best
}
