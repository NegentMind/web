# ARCHITECTURE.md — estructura, patrones y decisiones

Actualizado: 2026-11-30.

Marketing Orbital escrito localmente; home, arte y shell aceptados estáticamente
y la ronda de navegador realizada. El gate de `typecheck` y `build` lo ejecuta el
CI (`.github/workflows/ci.yml`) en cada push a `main` y en cada PR.
Dirección aprobada en `docs/dev/_archive/site-v2-design.md` y ejecución en
`docs/dev/_archive/plans/2026-11-16-orbital-site-v2.md`. Sus diagnósticos iniciales no
describen el árbol nuevo.

## Estructura de directorios

```text
web/
├── middleware.ts             # Matcher global (excluye api/_next/favicon): 301 www→apex y / → /en|/es
├── app/                      # App Router. Sin app/layout.tsx: un único root layout, el de (marketing)/[lang]
│   ├── orbital.css           # Entrada marketing: tokens nm2 + aliases Tailwind/shadcn
│   ├── orbital-hero.css      # Composición hero; importado por orbital.css
│   ├── orbital-pages.css     # Composiciones de páginas/galería; mismo entry
│   ├── orbital-scenes.css    # FieldCanvas y geometrías SVG originales
│   ├── orbital-home.css      # Composiciones y controles de historias de home (+ CSS del TransitionLab)
│   ├── orbital-vanta.css     # Bloque VantaDB; importado por orbital.css antes de shell
│   ├── orbital-shell.css     # Shell compartido; último import entre superficies
│   ├── orbital-gallery.css   # Solo galería; importado por design-system/layout.tsx
│   ├── orbital-ext.css       # Solo galería (componentes ext); importado por el mismo layout
│   ├── icon.svg              # Favicon Orbital coordinado con brand/orbital
│   ├── global-not-found.tsx  # 404 de las rutas que no casan con ningún layout (trae su propio <html>)
│   ├── robots.ts             # /robots.txt (allow all, disallow galerías, sitemap, Host sin esquema)
│   ├── sitemap.ts            # Cinco páginas × dos locales; sin galerías; lastmod + priority
│   ├── (marketing)/[lang]/
│   │   ├── layout.tsx        # Único root <html lang>; orbital.css + fontVarsV2 + metadata base + shell
│   │   ├── page.tsx          # Home EN/ES (Server Component)
│   │   ├── projects/page.tsx
│   │   ├── projects/vantadb/page.tsx
│   │   ├── about/page.tsx    # Laboratorio
│   │   ├── contribute/page.tsx
│   │   ├── [...rest]/page.tsx # Catch-all: slug desconocido bajo locale válido → notFound() real
│   │   └── design-system/    # layout.tsx (CSS de galería) + page.tsx + art/page.tsx: solo development, noindex
├── components/
│   ├── nm/README.md          # Biblioteca interna: nm/v2 activa, ui shadcn (nm/v1 retirado)
│   ├── nm/v2/                # Marca, secciones, acciones, proyectos, FAQ, shell y hero Orbital
│   └── ui/                   # shadcn — NO editar a mano; `npx shadcn add <x>` (button/card/input/label/sheet)
├── lib/
│   ├── site.ts               # URLs externas y flags (ver abajo)
│   ├── site-routes.ts        # PageId, PUBLIC_PAGES, hrefFor(lang, page)
│   ├── marketing-metadata.ts # Metadata localizada por página
│   ├── marketing-types.ts    # Contratos compartidos de copy y estados de proyecto
│   ├── content/              # Copy EN canónico, ES con la misma forma; getSiteCopy
│   │                         # + design-system-inventory.ts / design-system-preview.tsx (galería)
│   ├── i18n/                 # Contrato vivo: LOCALES/isLocale/Locale; el copy real vive en lib/content/
│   ├── fonts.ts              # next/font: fontVarsV2 (Plex Sans, Source Serif 4, JetBrains, Orbital Display local)
│   └── utils.ts              # cn()
├── public/brand/             # Copias de assets Orbital locales, poster base y variantes 480/960/1440 (avif+webp)
├── public/fonts/             # orbital-display.woff2 (servido vía next/font/local)
├── public/og.png             # OG Orbital 1200×630
├── public/manifest.webmanifest # Manifest mínimo (declarado desde el layout)
├── public/apple-touch-icon.png # 180×180; declarado a mano porque vive en public/
├── public/llms.txt           # Índice del sitio para crawlers de LLM
├── public/_headers           # Cache por capa (chunks inmutables; /brand, /fonts, /og.png) + cabeceras de assets
└── scripts/                  # generate-hero-variants.mjs (`npm run gen:images`), optimize-static-images.mjs
```

La biblioteca V1 (`components/nm/v1/`) se retiró el 2026-11-20; su archivo local
(`_archive/`) está en `.gitignore` y se destrackeó en `397f7a4`, así que **no
existe en el árbol del repo**.

## Routing, shell y SEO

`PageId = "home" | "projects" | "vantadb" | "about" | "contribute"` es el
contrato de `lib/site-routes.ts`. Sus rutas son `/[lang]`,
`/[lang]/projects`, `/[lang]/projects/vantadb`, `/[lang]/about` y
`/[lang]/contribute`, con `lang` en `en | es`. El cambio de idioma conserva
la página. Los 404 son reales, no redirecciones: un primer segmento que no es
locale válido lo corta `[lang]/layout.tsx` con `notFound()`; un slug
desconocido bajo un locale válido lo corta el catch-all
`[lang]/[...rest]/page.tsx`; y una ruta que no casa con ningún layout la
resuelve `app/global-not-found.tsx` (`experimental.globalNotFound`).

`middleware.ts` corre con matcher global
`/((?!api|_next/static|_next/image|favicon.ico).*)` y hace dos cosas: 301 de
`www.negentmind.com` a `negentmind.com` (path y query preservados) y
negociación de `/` por `Accept-Language` con `Vary: Accept-Language`. El
resto de rutas pasa intacto.

El root layout de marketing importa **solo `app/orbital.css`** como entrada
visual, aplica `fontVarsV2` y `body.nm2-site`, y compone `MotionProvider`,
`SiteHeader`, `<main id="main-content">` y `SiteFooter`. Las páginas no duplican
ese shell. El skip link apunta a `main-content`.

Cada página genera title/description, canonical, alternates de idioma y OG
mediante `lib/marketing-metadata.ts`; no heredar un canonical de home para
las interiores. El layout aporta la línea base del documento (`metadataBase`,
`manifest`, `apple-touch-icon` —que vive en `public/` y Next no autodetecta—,
`twitter`, `robots`). El sitemap enumera las cinco páginas bilingües con
`lastmod` (de `NEXT_PUBLIC_BUILD_DATE` o del momento del build) y `priority`
por página. La galería `/[lang]/design-system` y su ruta `/art` son internas,
`noindex`, fuera del sitemap, excluidas en `robots.txt` y con `notFound()`
fuera de `NODE_ENV === "development"`.

## Flags (`lib/site.ts`)

| Constante | Origen | Por defecto |
|---|---|---|
| `SITE_URL` | `NEXT_PUBLIC_SITE_URL` | `https://negentmind.com` |
| `HANDBOOK_URL` | `NEXT_PUBLIC_HANDBOOK_URL` | `null` → texto sin enlace |
| `CONTACT_EMAIL_ENABLED` | `NEXT_PUBLIC_CONTACT_EMAIL_ENABLED === "true"` | `false` → sin `mailto` |
| `VANTADB_REPO` | constante | `https://github.com/ness-e/Vantadb` (transferencia pendiente) |
| `VANTADB_DOCS` | derivada del repositorio | README del proyecto; no host inventado |
| `ORG_URL`, `CONTACT_EMAIL` y enlaces de comunidad/gobernanza | constantes | Centralizados en este archivo |

`NEXT_PUBLIC_*` se incrustan en build: cambiar un flag exige rebuild.
Los enlaces de contribución, Discussions, conducta, seguridad, marcas y
soporte también salen de este módulo. No exponer URLs privadas de Notion.

## Fronteras server/client y movimiento

| Capa | Responsabilidad |
|---|---|
| Server | Páginas, contenido localizado, metadata, gates y composición del shell/hero |
| `motion-provider.tsx` | Estado compartido de pausa y preferencia reducida; no gatea el contenido |
| `site-header.tsx` | Navegación fija/flotante, cambio de idioma y menú móvil Sheet/Radix |
| `page-hero.tsx` | Composición server asimétrica compartida por las cuatro rutas interiores |
| `section-heading.tsx`, `animated-heading.tsx` | Interfaz de titulares y animaciones Motion `assemble`/`focus`/`trace`/`decode`, visibles desde SSR |
| `field-canvas.tsx`, `blueprint-scene.tsx`, `scroll-scene.tsx` | Campos Canvas 2D con fallback SVG, geometrías originales y relaciones GSAP/ScrollTrigger |
| `core-orb.tsx` | Orbe-instrumento de `#org`: esfera de puntos en Canvas 2D con un punto espectral fijable; poster SVG como superficie SSR/reduced |
| `section-transition/` | Bandas canvas entre tonos (`variants.ts` con 5 renderers puros), `section-transition.tsx` (prop `height` opcional) y el lab dev en dos piezas: `transition-lab.tsx` (contexto + provider + hooks, ligero, en el bundle) y `transition-lab-panel.tsx` (UI, chunk lazy `ssr:false`). El lab nunca se activa en producción: solo `NODE_ENV=development` lo enciende |
| `system-story.tsx`, `holon-explorer.tsx`, `evidence-path.tsx`, `principle-rules.tsx`, `vantadb-showcase.tsx` | Historias interactivas de home; cada una compone ScrollScene + una sola gramática gráfica |
| `art-mount.tsx` | Monta presets de arte (warp Paper) en superficies no-hero; hoy solo la demo del catálogo interno |
| `spectral-plate.tsx` | El espectro como instrumento: anillos concéntricos, bezel de ticks y núcleo de registro; lo monta el hero y la tarjeta de invitación |
| `smooth-scroll.tsx` | Lenis dinámico solo con movimiento permitido; raf sincronizado con GSAP; anchors con `scroll-margin-top` |
| `motion-preference.tsx`, `viewport-fade.tsx`, `pointer-feedback.tsx` | Control global en footer y efectos decorativos sin capturar interacción; el fade se oculta bajo el hero |
| `hero-background.tsx` | Placa orbital del hero en CSS (retícula 24/120 px, marco con reglilla, anillos espectrales con giro lento y deriva de puntero); sin WebGL ni póster, el `h1` es el LCP; fullbleed por defecto |
| `hero-warp.tsx`, `hero-preset.ts` | Warp de Paper Shaders para donde el arte es el sujeto (`design-system/art`, `art-mount.tsx`); pool de 3 presets |
| `hero-entrance.tsx` | Entrada CSS de primer render; sin reseteo asíncrono ni dependencia de GPU. |
| `faq.tsx` | Disclosure nativo `details/summary`; no necesita otro motor ni dependencia |

`MotionProvider` centraliza pausa, preferencia del sistema y `html[data-motion]`. El control global está en el footer; el hero no tiene botón local. El sistema nunca oculta contenido ni espera a una animación. `prefers-reduced-motion` conserva arte estático y deshabilita el control cuando la preferencia del sistema prevalece.

`SiteHeader` es una única navegación fija, transparente e integrada en el marco del hero al inicio. Motion observa posición/dirección de scroll con histéresis: entra en modo flotante por encima de 96 px y no vuelve al estado integrado hasta bajar de 40 px (`site-header.tsx`). El menú móvil sigue usando Sheet/Radix.

CSS posee la entrada del hero en primer render. Motion gestiona navegación, titulares y controles. GSAP gestiona reveals de sección y decor acotado en `ScrollScene` (trazo `top 90%` a `center 55%`, flotación `top bottom` a `bottom top`, scrub 0.8) y el easing del puntero sobre el shader Paper. `SmoothScroll` monta Lenis solo con movimiento permitido; su raf corre en el ticker de GSAP cuando el plugin está cargado, para que `ScrollTrigger` siga la posición suavizada. Los listeners se retiran al pausar o desmontar; el tween del puntero se cancela sin reiniciar el frame. Nunca se importan ambos motores en un mismo componente ni se transforman desde dos motores los mismos wrappers. Sin scroll hijack, pin ni pistas de 400vh.

`FieldCanvas` ofrece `wave`, `orbit`, `network` y `memory`, con fallback SVG SSR determinista. Canvas 2D solo anima con movimiento permitido, intersección y pestaña visible; no necesita otra librería. El límite es 1.400 puntos desktop o 600 móvil/puntero grueso, DPR máximo 1,5 y objetivo de planificación de 30 fps, no rendimiento medido. `BlueprintScene` ofrece diagramas semánticos con etiquetas HTML e iconos Lucide cuando recibe `labels`, o sólidos SVG decorativos cuando no las recibe. `ScrollScene` posee su trazo y flotación; ya no hay tilt ni bucles de la geometría explicativa.

`PageHero` comparte composición asimétrica entre Proyectos (`network`), VantaDB (`memory`), Laboratorio (`orbit`) y Contribuir (`wave`). La home alterna carbón con papel/plata y usa controles accesibles para explorar sistema, memoria, Scopegrain, holones y evidencia. El footer abre con el símbolo «n.» y cierra con el wordmark Orbital a ancho completo (`nm2-footer__signature`). `ViewportFade` y `PointerFeedback` son decorativos, no capturan interacción y no sustituyen el cursor nativo.

Paper Shaders está fijado en **0.0.82, Apache-2.0**. El runtime elegido usa
`ShaderMount` vanilla público y `warpFragmentShader` de `@paper-design/shaders`
mediante un wrapper React local mínimo con `try/catch` y cleanup. La versión
React de Paper inicializa de forma asíncrona y su fallo no queda cubierto por
un ErrorBoundary; de ahí el adaptador, no un shader/loop propio. La librería
mantiene el shader y la gestión del loop/visibility. No se reutiliza el GLSL
V1 ni el runtime de Framer.

El poster local se entrega con SSR y actúa como fallback inmediato. El canvas
es progresivo, solo si el movimiento está permitido y el hero visible.
Pausa equivale a `speed: 0`; pestaña oculta o hero fuera de viewport pausa el
efecto. Con reduced motion se conserva el poster estático, sin GPU. El
contenido nunca espera a WebGL. No hay medición que permita afirmar mejoras
de FPS, rendimiento o bundle.

## Patrones obligatorios

1. **Server Components por defecto.** `"use client"` solo donde haya interactividad.
   Un gate (`notFound()`) nunca vive en un Client Component: se separa en `page.tsx`
   server + componente cliente.
3. **URLs centralizadas.** Ningún `https://github.com/...` ni email literal fuera de `lib/site.ts`.
4. **Copy separado de presentación.** Marketing usa `lib/content/`, con ES
   siguiendo la forma de EN. No mantener el nuevo copy en dos diccionarios
   paralelos.
5. **Motores separados.** Aplicar el contrato de movimiento anterior:
   navegación, titulares y controles con Motion; entrada del hero y
   `ScrollScene` con GSAP. Sin motores compartidos en un componente ni
   wrappers transformados por ambos. Sin loader, scroll hijack, pin ni pistas de 400vh.
6. **Estilos Orbital:** tokens `--nm2-*`, aliases Tailwind/shadcn y composición
   en `nm/v2`; preservar `components/ui/*` sin personalización manual.
   El ritmo vertical es una escala de tres tokens (`--nm2-section-gap`,
   `--nm2-block-gap`, `--nm2-band-space` en `app/orbital.css`); no introducir
   paddings/márgenes de sección con valores sueltos.
7. **Estados honestos.** Activo/incubación/visión se escriben; no dependen
   solo del color ni se convierten en telemetría simulada.

## Decisiones (ADR resumidos)

| Decisión | Por qué | Prohibido |
|---|---|---|
| Next.js App Router con route group | Un único root layout: marketing con `lang` dinámico (`app/(marketing)/[lang]/layout.tsx`) | `pages/`, `getServerSideProps` |
| Tailwind v4 (`@theme`) | Tokens como utilidades | tailwind.config.js, hex sueltos |
| shadcn new-york | Primitivas accesibles copiadas al repo | Editar `components/ui/*` a mano |
| Orbital aislado de V1 | Nuevo marketing sin migrar producto, Remotion ni perfil publicado | Sincronizar nuevos colores al pipeline congelado |
| Paper vanilla + adaptador mínimo | Capturar fallos de montaje y liberar recursos sin copiar el motor | GLSL propio, runtime Framer o fallback dependiente del canvas |
| Cloudflare Workers vía `@opennextjs/cloudflare` | Vía de despliegue documentada, SSR + middleware; ver `DEPLOY.md` | VPS propio; `@cloudflare/next-on-pages` |

## Compatibilidad y validación

La biblioteca V1 eliminada en `2281bb9` se restauró como archivo local en
`_archive/nm-v1/` (2026-11-20) y **ya no forma parte del repo**: `_archive/`
está en `.gitignore` y se destrackeó en `397f7a4`. No queda rastro de sus
tipos: `Dict` se retiró de `lib/i18n/` en `db8a867` y `HalftoneKind` ya no
existe en `lib/marketing-types.ts`. La regla del
proyecto —todo elemento vive en la
biblioteca interna— está en `components/nm/README.md`.
Los assets nuevos se coordinan en `../os/brand/assets/orbital/` y se copian a
`public/brand/`, `app/icon.svg` y `public/og.png`; ni Remotion ni el perfil
GitHub congelado cambian por esta migración. `../os/brand/assets/orbital/font/`
hospeda **Orbital Display v0.4.1** (A–Z + a–z + puntuación + diacríticos ES;
93 glifos en el binario, verificado en `public/fonts/orbital-display.woff2`,
byte a byte el mismo export): se sirve como font-face real
(`next/font/local` → `--font-orbital-display`, archivo en
`public/fonts/`) para el wordmark y el experimento del lab; los titulares
publicados van en Outfit y los dígitos, que la fuente no cubre, caen a
Outfit por la pila de `font-family`.
El antiguo mapa SVG de glifos (`nm/v2/orbital-glyphs.tsx`) se retiró: la
fuente es la única vía.
El nombre de la organización se escribe NEGENT MIND en mayúsculas.

Este mapa documenta código local. La ronda de navegador de esta iteración está realizada: cinco rutas por idioma en escritorio, home y héroes interiores a 390×844, y hero a 1024×600. Se ejercieron selección de diagramas, menú móvil con Escape y retorno de foco, pausa/reanudación sin perder la selección y preferencia reducida real de Chromium. La consola de una sesión normal nueva no mostró errores ni el aviso espurio de movimiento reducido. Las capturas de esa ronda (`orbital-review-2026-11-17`) no están en el árbol actual de `../os/brand/specimens/out/`. `typecheck` y `build` los ejecuta el CI en cada push (verde en el último run, 2026-11-30). Esta ronda no acredita auditoría WCAG completa ni rendimiento medido. Comandos y detalle operativo en `README.md`.
