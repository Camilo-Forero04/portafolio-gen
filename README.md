# Camilo Forero — Portafolio

Portafolio personal enfocado en desarrollo Backend y Full-Stack: proyectos reales, demos en video y las decisiones técnicas detrás de cada uno.

## Demo

**[Ver sitio en vivo](https://camilo-forero04.github.io/portafolio-gen/)**

## Captura

![Vista previa del portafolio de Camilo Forero](./assets/preview.png)

## Proyectos destacados

- **La Gaceta del Inglés** *(En Producción)* — Plataforma educativa y tienda digital. Webhook de Wompi con firma SHA-256, validación de monto e idempotencia, persistencia en PostgreSQL, entrega vía Resend y reporte a Meta CAPI (`Next.js`, `PostgreSQL`, `Wompi API`, `Railway`, `n8n`).
- **Blank Space E-commerce** *(En desarrollo)* — Buscador del panel administrativo con búsqueda difusa en Fuse.js (tolerante a errores de escritura y tildes) indexando el catálogo una sola vez en memoria (`JavaScript ES6+`, `Fuse.js`, `Java 21`, `Spring Boot`).
- **Parche 90** *(Proyecto propio)* — Tienda de ropa deportiva enfocada en conversión y analítica; eliminó el checkout tradicional para cerrar compras directo en WhatsApp con seguimiento vía Meta Pixel (`Next.js`, `Meta Pixel`, `Vercel`, `Frontend`).

## Stack

- **HTML5 semántico** — estructura accesible (landmarks, skip link, `<dialog>` nativo para demos, `<details>` en la trayectoria, ARIA localizado, Open Graph / Twitter Cards).
- **CSS3 puro** — estética TUI/terminal sin frameworks; grid responsivo de 12 columnas, custom properties (`:root`), `color-mix()`, `clamp()`, `prefers-reduced-motion`, `@media print` y `forced-colors`.
- **JavaScript ES6+ (vanilla)** — sin dependencias ni bundlers en producción:
  - Lluvia Matrix en **Canvas 2D** (`js/lluvia-matrix.js`) y fondo topográfico ASCII con `IntersectionObserver` (`js/fondo-ascii.js`).
  - Efecto de tipeo interactivo en el hero (`js/tipeo.js`).
  - Modal nativo `<dialog>` para demos en video `WebM` / `MP4` con pósters `WebP` (`js/demo-modal.js`).
  - Internacionalización (**ES / EN / FR**) con archivos JSON en `locales/` y descarga de CV localizada (`js/i18n.js`).
  - Copiado de correo al portapapeles en escritorio con fallback a `mailto:` en móvil (`js/correo.js`).
- **Pipeline de demos (desarrollo)** — grabación automatizada con **Playwright** (`scripts/grabar.js`) y procesamiento a `WebM`/`MP4`/`WebP` con **FFmpeg** (`scripts/procesar.js`) vía `npm run videos`.
- **Tipografía** — Orbitron, IBM Plex Sans y JetBrains Mono (Google Fonts).
- **Despliegue** — GitHub Pages.

## Diseño

- [Portafolio Mock Up (Figma)](https://www.figma.com/design/mpxqiFSqbwbOkBEsWlLxLQ/Portafolio?node-id=0-1&p=f&t=MedN23Rwm4Ge0LNf-0)
