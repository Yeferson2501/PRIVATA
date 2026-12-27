export type BlogPost = {
  slug: string
  title: string
  date: string
  excerpt: string
  body: string[]
}

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'explorar-con-discrecion',
    title: 'Cómo explorar PRIVATA con discreción',
    date: '18 de diciembre de 2026',
    excerpt: 'Pasos simples para revisar perfiles, comparar ciudades y escribir solo cuando tengas claro el plan.',
    body: [
      'PRIVATA está pensado para mayores de 18 años que quieren revisar anuncios de compañía en Colombia con calma. Empieza en Explorar, filtra por ciudad y categoría, y abre solo los perfiles que te interesen.',
      'Lee la cobertura, la modalidad y la tarifa antes de escribir. Si un dato no está claro, usa el contacto publicado en el anuncio y confirma zona y horario. No compartas documentos, claves ni datos de pago en el primer mensaje.',
      'Los anuncios marcados como demostración son ficticios: sirven para recorrer el sitio y no abren un chat real.',
    ],
  },
  {
    slug: 'leer-un-perfil',
    title: 'Qué mirar en un perfil antes de escribir',
    date: '12 de diciembre de 2026',
    excerpt: 'Nombre, ciudad, modalidad, tarifa y disponibilidad: la ficha reúne lo necesario para decidir con información.',
    body: [
      'Cada anuncio muestra ciudad, cobertura, modalidad y tarifa. En el perfil ves también servicios, galería y publicaciones de demostración cuando el anuncio es ficticio.',
      'La disponibilidad aparece dentro del anuncio. El menú Disponibles ahora usa ese horario para mostrarte perfiles cuyo rango cubre este momento, sin volver a poner ese filtro en el panel de Explorar.',
      'Si algo no coincide con lo publicado, no continúes la conversación y usa Denunciar contenido para dejar constancia en este navegador.',
    ],
  },
  {
    slug: 'contenido-que-no-deberia-estar',
    title: 'Qué hacer si ves contenido que no debería estar',
    date: '8 de diciembre de 2026',
    excerpt: 'PRIVATA es solo para adultos. Si un anuncio parece de un menor, pide datos o incumple las reglas, denúncialo.',
    body: [
      'No interactúes con anuncios que sugieran personas menores de 18 años, coacción o material no consentido. Cierra la ficha y abre Denunciar contenido.',
      'El formulario de esta versión es demostrativo: guarda el reporte en tu navegador para probar el flujo. No envía el caso a un equipo real todavía.',
      'Si estás en peligro inmediato, contacta a las autoridades locales. PRIVATA no sustituye una denuncia oficial.',
    ],
  },
]

export function postBySlug(slug: string) {
  return BLOG_POSTS.find((post) => post.slug === slug)
}
