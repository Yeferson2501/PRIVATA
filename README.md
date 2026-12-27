# PRIVATA

Espacio en español (es-CO) para explorar y publicar anuncios de compañía entre adultos. La versión 0.1.0 es un sitio estático, con un catálogo de demostración y anuncios propios guardados en el navegador.

Sitio: [https://yeferson2501.github.io/PRIVATA/](https://yeferson2501.github.io/PRIVATA/)

## Ramas

- `main`: producción. Solo recibe cambios autorizados y no publica el sitio.
- `desarrollo`: trabajo diario. Cada push compila y despliega GitHub Pages.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:5173/PRIVATA/`. La base `/PRIVATA/` es la misma del sitio de proyecto.

```bash
npm run build
npm run preview
```

## GitHub Pages

El workflow `.github/workflows/deploy-pages.yml` se ejecuta en cada push a `desarrollo` y con `workflow_dispatch`.

Antes del primer despliegue, en el repositorio:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. **Settings → Environments → github-pages → Deployment branches:** incluye la rama `desarrollo`. GitHub suele dejar ese environment limitado a `main`.

El workflow vive en `desarrollo`. Para lanzarlo a mano, elige esa rama en la pestaña Actions.

## Contenido

Los anuncios marcados como demostración son ficticios. Entran solo mayores de 18 años. Lo que publiques permanece en `localStorage` de ese navegador.

El perfil de cada modelo (`/perfil/:id`) muestra Galería, Servicios, Sobre mí y Reseñas en una sola columna. El Feed y la suscripción VIP quedan guardados detrás de `PROFILE_VIP_FEED_ENABLED` en `src/lib/flags.ts`, apagada por defecto hasta que haya fondos para reactivarlos. Con la bandera apagada no hay panel lateral de Reserva.

La referencia visual original está en `design/`.
