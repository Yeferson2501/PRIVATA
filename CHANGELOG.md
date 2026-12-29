# Changelog

## [Unreleased]

- El hero de inicio pasa a una suite de noche: ciudad al fondo, cama de satén y cortinas de terciopelo, con parallax por scroll y, en escritorio, por puntero. Al cambiar de escena cambia la ciudad; la cama y las cortinas permanecen.
- Se recorta el aspecto genérico del sitio: se quitan antetítulos en mayúsculas, texto en degradado, grilla y brillos decorativos del hero, cursor personalizado y halos de las tarjetas. La paleta nocturna, los planes y los flujos se mantienen.
- En `/perfil/:id`, las etiquetas quedan solo en la pestaña **Sobre mí**. En la cabecera, **WhatsApp** y **Telegram** aparecen debajo de la tarifa.
- El perfil `/perfil/:id` deja de mostrar el panel lateral de **Reserva**. Los botones de WhatsApp, Telegram y **← Volver al anuncio** siguen en la cabecera. Con `PROFILE_VIP_FEED_ENABLED` apagada, el perfil usa una sola columna a ancho completo para Galería, Servicios, Sobre mí y Reseñas. Si la bandera se activa, la columna lateral muestra solo **Acceso exclusivo / Suscripción VIP**.
- El perfil `/perfil/:id` abre en **Galería** y deja las pestañas **Galería**, **Servicios**, **Sobre mí** y **Reseñas**. **Sobre mí** muestra bio, apariencia, estilo, ciudad, zonas, disponibilidad, idiomas y etiquetas. **Reseñas** presenta calificación, autor, fecha y comentario de demostración. La pestaña **Anuncios** se elimina. El **Feed** y el bloque **Acceso exclusivo / Suscripción VIP** quedan detrás de `PROFILE_VIP_FEED_ENABLED` en `src/lib/flags.ts` (apagada por defecto): el código se conserva para reactivarlos cuando haya fondos. Con la bandera apagada, la galería muestra las fotos sin bloqueos VIP.
- El menú hamburguesa queda orientado a quien explora: se quita **Mis anuncios** de ese menú (la ruta `/mis-anuncios` sigue existiendo) y se agregan **Herramientas** (Disponibles Ahora, Escorts Cerca de Mí, Perfiles Nuevos) y **Otros** (Denunciar Contenido, Sobre PRIVATA, Blog, Mapa del Sitio, Términos de Uso y Política de Privacidad), con íconos, separadores y scroll interno.
- Disponibles Ahora, Escorts Cerca de Mí y Perfiles Nuevos abren vistas de Explorar. El panel de filtros sigue sin la sección de disponibilidad.
- El aviso de mayoría de edad aparece siempre al abrir o recargar la página, en la portada y en cualquier ruta interna. La aceptación vale solo para esa carga: al navegar entre Inicio, Explorar, un anuncio o un perfil no se pide de nuevo. Se elimina la clave antigua `privata.adult.v1` de `localStorage`.
- Las categorías pasan a **Todas**, **Escorts**, **Gigólos**, **Trans** y **Masajes**. Los anuncios de Acompañantes, Modelos, Influencers y Chicas VIP, incluidos los guardados en el navegador, se migran para no quedar con una categoría inválida.
- El panel de filtros de Explorar y la búsqueda de la portada ya no filtran por disponibilidad. En Explorar, debajo de Plan, hay **Etiquetas**: buscador con sugerencias, chips más usados, Ver más agrupado, coincidencia de todas o Cualquiera, y un máximo de 5 etiquetas. La disponibilidad sigue visible dentro del anuncio.
- En `/perfil/:id`, la cabecera y la tarjeta VIP muestran **WhatsApp** y **Telegram**. Si el anuncio es real y publicó ese canal, el botón abre `wa.me` o `t.me`. En perfiles de demostración, o si el canal no está configurado, un diálogo indica que no se abre un chat real ni se comparten datos.
- La pestaña del perfil se llama **Servicios**: lista de experiencias según categoría y modalidad, más tarifa, modalidad, disponibilidad, ciudad, cobertura, plan y boost. Las métricas de la portada muestran publicaciones, exclusivos y servicios.
- El perfil `/perfil/:id` ya no muestra las historias destacadas circulares (`Tarifas`, `Zona`, `Disponibilidad`, `Servicios`). La cabecera y la bio quedan junto a las pestañas Feed, Galería, Anuncios y Servicios.
- El perfil `/perfil/:id` combina la portada panorámica, la suscripción VIP de demostración y el feed con publicaciones públicas y exclusivas bloqueadas, junto con la galería en cuadrícula. La suscripción y los desbloqueos se guardan en este navegador y no hay cobro real.
- En la ficha de cada anuncio, junto al nombre, hay un botón **Ver perfil** que abre `/perfil/:id`. El perfil usa una cabecera editorial tipo Instagram: avatar con aro según el plan, handle, métricas, cuadrícula de publicaciones, anuncios y servicios.
- Las tarjetas se distinguen por plan: Plata neutra, Oro con borde y brillo dorado, Diamante con bisel cristal blanco-azulado y destello al pasar el cursor. **En el Top** usa el marco rosa-coral del logo, un pulso sutil y un contador `MM:SS` en vivo del boost de 30 minutos.
- En **En el Top**, cada tarjeta muestra las insignias `TOP` y el plan (`Diamante`, `Oro` o `Plata`). En Diamante, Oro, Plata, Explorar y el resto de vistas, la tarjeta muestra solo la insignia del plan, sin `TOP` ni el resaltado de boost.
- El inicio abre con la sección **En el Top**: anuncios con boost activo, en cola FIFO (`boostedAt` ascendente). El boost no saca al anuncio de Diamante, Oro o Plata. Las tarjetas usan la grilla de Diamante, lucen la insignia `TOP` junto al plan y se despliegan de 4 a 15 con `Ver todos`.
- El catálogo de demostración tiene 15 anuncios en Diamante, 15 en Oro y 15 en Plata. En la vista compacta se ven 4, 5 y 6 tarjetas; `Ver todos` despliega las 15 de cada sección.
- En el inicio, `Ver todos` de Diamante, Oro y Plata despliega más tarjetas de esa sección en la misma página y pasa a `Ver menos`. El botón general junto a `Anuncios por plan` abre o cierra las tres secciones a la vez.
- El catálogo de demostración incluye al menos dos filas completas por plan: 8 anuncios en Diamante, 10 en Oro y 12 en Plata.
- El inicio muestra tres secciones de anuncios por plan: Diamante, Oro y Plata, con tarjetas y columnas según la jerarquía.
- El catálogo, Explorar y Publicar reconocen el plan. Los anuncios antiguos sin plan quedan en Plata.

## [0.2.0] - 2026-12-18

Experiencia visual cinematográfica, con la identidad nocturna y el kit de marca Variante B.

- Hero de tres escenas con transición en barrido, bruma, riel de miniaturas y búsqueda flotante conectada al catálogo.
- Tipografía Editorial Nocturno: Cormorant Garamond y Plus Jakarta Sans. Paleta `#0A0608`, `#170E13`, `#FF4D93`, `#E30D72`.
- Tarjetas editoriales con favoritos en este navegador, vuelo de la foto hacia la ficha y edición de anuncios propios.
- Favicons y logos oficiales en `public/brand/`. El despliegue de GitHub Pages no cambia.

## [0.1.0] - 2026-12-18

Primera versión de PRIVATA, lista para GitHub Pages desde la rama `desarrollo`.

- Exploración con búsqueda en vivo, filtros por categoría, ciudad, modalidad y rango de precio, y ordenamiento.
- Fichas con descripción, tarifa, cobertura, disponibilidad, reseña de ejemplo y contacto.
- Publicar, previsualizar y eliminar anuncios propios guardados en el navegador.
- Catálogo de demostración en español (es-CO), marcado como ficticio, con confirmación de mayoría de edad.
- Despliegue automático con las acciones oficiales de GitHub Pages en cada push a `desarrollo`.
