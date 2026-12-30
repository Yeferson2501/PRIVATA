import { asset } from './format'

export type Cover = { src: string; position: string }

export const SALON = {
  src: asset('hero/fondo-salon-1920.webp'),
  srcSet: `${asset('hero/fondo-salon-1920.webp')} 1920w, ${asset('hero/fondo-salon.webp')} 3840w`,
  sizes: 'max(124vw, 210vh)',
  width: 3840,
  height: 2160,
} as const

export const MODEL_SIZES =
  '(max-width: 640px) 86vw, (max-width: 1000px) min(64vw, 520px), (max-width: 1200px) min(48vw, 640px), min(46vw, 700px)'

const MODEL_2_SIZES =
  '(max-width: 640px) 104vw, (max-width: 1000px) min(80vw, 645px), (max-width: 1200px) min(60vw, 794px), min(58vw, 868px)'

const MODEL_3_SIZES =
  '(max-width: 640px) 106vw, (max-width: 1000px) min(90vw, 728px), (max-width: 1200px) min(68vw, 896px), min(65vw, 980px)'

export type Slide = {
  id: string
  image: string
  imageSrcSet: string
  imageSizes: string
  width: number
  height: number
  thumb: string
  lines: [string, string]
  caption: string
}

export const SLIDES: Slide[] = [
  {
    id: 'bienvenida',
    image: asset('hero/slide-1.webp'),
    imageSrcSet: `${asset('hero/slide-1-1000.webp')} 1000w, ${asset('hero/slide-1.webp')} 2000w`,
    imageSizes: MODEL_SIZES,
    width: 2000,
    height: 1862,
    thumb: asset('hero/thumb-1.webp'),
    lines: ['Bienvenido a', 'Privata'],
    caption: 'Anuncios de compañía en las principales ciudades de Colombia.',
  },
  {
    id: 'compania',
    image: asset('hero/slide-2.webp'),
    imageSrcSet: `${asset('hero/slide-2-1000.webp')} 1000w, ${asset('hero/slide-2.webp')} 2000w`,
    imageSizes: MODEL_2_SIZES,
    width: 2000,
    height: 1435,
    thumb: asset('hero/thumb-2.webp'),
    lines: ['Encuentra tu', 'compañía'],
    caption: 'Filtra por ciudad, categoría y etiquetas. Solo mayores de 18 años.',
  },
  {
    id: 'colombia',
    image: asset('hero/slide-3.webp'),
    imageSrcSet: `${asset('hero/slide-3-1000.webp')} 1000w, ${asset('hero/slide-3.webp')} 2000w`,
    imageSizes: MODEL_3_SIZES,
    width: 2000,
    height: 1201,
    thumb: asset('hero/thumb-3.webp'),
    lines: ['Noches en', 'Colombia'],
    caption: 'Publica tu anuncio y deja la ficha y la tarifa bajo tu control.',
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
  'demo-carolina': 25,
  'demo-manuela': 28,
  'demo-andrea': 24,
  'demo-gabriela': 30,
  'demo-catalina': 23,
  'demo-alejandra': 26,
  'demo-fernanda': 27,
  'demo-lorena': 22,
  'demo-ximena': 29,
  'demo-tatiana': 24,
  'demo-vanessa': 25,
  'demo-melissa': 23,
  'demo-adriana': 28,
  'demo-nicole': 26,
  'demo-estefania': 27,
  'demo-mariangel': 28,
  'demo-laura': 24,
  'demo-paloma': 26,
  'demo-julieta': 30,
  'demo-michelle': 25,
  'demo-constanza': 29,
  'demo-veronica': 23,
  'demo-jessica': 24,
  'demo-karen': 27,
  'demo-silvia': 25,
  'demo-monica': 22,
  'demo-patricia': 28,
  'demo-angela': 23,
  'demo-claudia': 26,
  'demo-liliana': 24,
}

const COVERS: Record<string, Cover> = {
  'demo-valentina': { src: asset('hero.jpg'), position: '58% 12%' },
  'demo-antonia': { src: asset('editorial/hotel.jpg'), position: '50% 42%' },
  'demo-camila': { src: asset('editorial/salon.jpg'), position: '52% 38%' },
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
  'demo-carolina': { src: asset('editorial/hotel.jpg'), position: '42% 36%' },
  'demo-manuela': { src: asset('editorial/poblado.jpg'), position: '48% 40%' },
  'demo-andrea': { src: asset('editorial/cali.jpg'), position: '38% 44%' },
  'demo-gabriela': { src: asset('editorial/caribe.jpg'), position: '70% 42%' },
  'demo-catalina': { src: asset('editorial/andes.jpg'), position: '44% 38%' },
  'demo-alejandra': { src: asset('editorial/salon.jpg'), position: '36% 34%' },
  'demo-fernanda': { src: asset('editorial/costa.jpg'), position: '58% 36%' },
  'demo-lorena': { src: asset('editorial/andina.jpg'), position: '42% 40%' },
  'demo-ximena': { src: asset('editorial/cali.jpg'), position: '62% 48%' },
  'demo-tatiana': { src: asset('editorial/andes.jpg'), position: '72% 34%' },
  'demo-vanessa': { src: asset('editorial/poblado.jpg'), position: '56% 32%' },
  'demo-melissa': { src: asset('editorial/cali.jpg'), position: '46% 58%' },
  'demo-adriana': { src: asset('editorial/costa.jpg'), position: '28% 44%' },
  'demo-nicole': { src: asset('editorial/caribe.jpg'), position: '34% 52%' },
  'demo-estefania': { src: asset('editorial/andina.jpg'), position: '64% 38%' },
  'demo-mariangel': { src: asset('editorial/hotel.jpg'), position: '36% 40%' },
  'demo-laura': { src: asset('editorial/poblado.jpg'), position: '42% 36%' },
  'demo-paloma': { src: asset('editorial/caribe.jpg'), position: '48% 44%' },
  'demo-julieta': { src: asset('editorial/cali.jpg'), position: '32% 50%' },
  'demo-michelle': { src: asset('editorial/costa.jpg'), position: '64% 34%' },
  'demo-constanza': { src: asset('editorial/andina.jpg'), position: '38% 42%' },
  'demo-veronica': { src: asset('editorial/salon.jpg'), position: '54% 36%' },
  'demo-jessica': { src: asset('editorial/cali.jpg'), position: '58% 40%' },
  'demo-karen': { src: asset('editorial/andes.jpg'), position: '36% 42%' },
  'demo-silvia': { src: asset('editorial/caribe.jpg'), position: '22% 58%' },
  'demo-monica': { src: asset('editorial/poblado.jpg'), position: '62% 38%' },
  'demo-patricia': { src: asset('editorial/costa.jpg'), position: '46% 40%' },
  'demo-angela': { src: asset('editorial/andina.jpg'), position: '56% 44%' },
  'demo-claudia': { src: asset('editorial/salon.jpg'), position: '28% 32%' },
  'demo-liliana': { src: asset('editorial/andes.jpg'), position: '60% 36%' },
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
