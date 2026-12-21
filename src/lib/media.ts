import { asset } from './format'

export type Cover = { src: string; position: string }

export type Slide = {
  id: string
  image: string
  thumb: string
  position: string
  lines: [string, string]
  kicker: string
  caption: string
}

export const SLIDES: Slide[] = [
  {
    id: 'bienvenida',
    image: asset('hero/slide-1.webp'),
    thumb: asset('hero/thumb-1.webp'),
    position: '50% 50%',
    lines: ['Bienvenido a', 'Privata'],
    kicker: 'Descubre PRIVATA',
    caption: 'Explora anuncios de compañía discretos en las principales ciudades de Colombia.',
  },
  {
    id: 'compania',
    image: asset('hero/slide-2.webp'),
    thumb: asset('hero/thumb-2.webp'),
    position: '50% 50%',
    lines: ['Encuentra tu', 'compañía'],
    kicker: 'Perfiles destacados',
    caption: 'Filtra por ciudad, categoría y disponibilidad en un entorno privado para mayores de 18 años.',
  },
  {
    id: 'colombia',
    image: asset('hero/slide-3.webp'),
    thumb: asset('hero/thumb-3.webp'),
    position: '50% 50%',
    lines: ['Noches en', 'Colombia'],
    kicker: 'Publica con discreción',
    caption: 'Crea y gestiona tu anuncio en minutos, con la ficha y las tarifas bajo tu control.',
  },
]

const AGES: Record<string, number> = {
  'demo-valentina': 24,
  'demo-antonia': 27,
  'demo-camila': 23,
  'demo-sofia': 26,
  'demo-sara': 29,
  'demo-renata': 25,
  'demo-mariana': 28,
  'demo-paula': 24,
  'demo-elena': 27,
  'demo-daniela': 22,
  'demo-lucia': 26,
  'demo-isabella': 31,
  'demo-valeria': 25,
  'demo-natalia': 23,
  'demo-juliana': 28,
}

const COVERS: Record<string, Cover> = {
  'demo-valentina': { src: asset('hero.jpg'), position: '58% 12%' },
  'demo-antonia': { src: asset('editorial/hotel.jpg'), position: '50% 42%' },
  'demo-camila': { src: asset('editorial/poblado.jpg'), position: '48% 58%' },
  'demo-sofia': { src: asset('editorial/costa.jpg'), position: '40% 40%' },
  'demo-sara': { src: asset('editorial/caribe.jpg'), position: '62% 48%' },
  'demo-renata': { src: asset('editorial/salon.jpg'), position: '46% 40%' },
  'demo-mariana': { src: asset('editorial/andes.jpg'), position: '30% 62%' },
  'demo-paula': { src: asset('editorial/caribe.jpg'), position: '18% 70%' },
  'demo-elena': { src: asset('editorial/cali.jpg'), position: '55% 50%' },
  'demo-daniela': { src: asset('editorial/andina.jpg'), position: '50% 46%' },
  'demo-lucia': { src: asset('editorial/costa.jpg'), position: '78% 28%' },
  'demo-isabella': { src: asset('editorial/cali.jpg'), position: '24% 72%' },
  'demo-valeria': { src: asset('editorial/cali.jpg'), position: '70% 36%' },
  'demo-natalia': { src: asset('editorial/andes.jpg'), position: '68% 40%' },
  'demo-juliana': { src: asset('editorial/salon.jpg'), position: '62% 30%' },
}

const BY_CITY: Record<string, Cover> = {
  Bogotá: { src: asset('editorial/andes.jpg'), position: '50% 50%' },
  Medellín: { src: asset('editorial/poblado.jpg'), position: '50% 48%' },
  Cali: { src: asset('editorial/cali.jpg'), position: '50% 50%' },
  Barranquilla: { src: asset('editorial/costa.jpg'), position: '50% 42%' },
  Cartagena: { src: asset('editorial/caribe.jpg'), position: '50% 55%' },
  Bucaramanga: { src: asset('editorial/andina.jpg'), position: '50% 46%' },
}

export function ageFor(id: string) {
  return AGES[id] ?? null
}

export function coverFor(ad: { id: string; city: string }): Cover {
  return COVERS[ad.id] ?? BY_CITY[ad.city] ?? { src: asset('editorial/salon.jpg'), position: '50% 45%' }
}
