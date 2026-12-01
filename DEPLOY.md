# DEPLOY.md — puesta en producción de `web/`

Runbook para el fundador. Ningún paso lo ejecuta un agente.

> **ESTADO: web EN VIVO en `negentmind.com` (2026-11-29).**
> Dominio `negentmind.com` comprado en Cloudflare Registrar (2026-11-28).
> El 29-11-2026 se instaló `@opennextjs/cloudflare@1.20.18` + `wrangler`, se crearon
> `wrangler.jsonc`, `open-next.config.ts` y `public/_headers`, se añadieron los
> scripts `preview`/`deploy`/`upload`/`cf-typegen`, y `opennextjs-cloudflare build`
> **pasa (exit 0)**. `next/image` quedó en `unoptimized` (el poster es .webp; la
> ruta optimizada requeriría Cloudflare Images y rompería la CSP `img-src 'self'`);
> el poster del hero ya no depende de él: se sirve con `<picture>` + variantes
> AVIF/WebP propias (`npm run gen:images`, ver `DESIGN_SYSTEM.md`).
> Smoke deploy en `workers.dev` verificado (histórico: `wrangler.jsonc` fija hoy
> `workers_dev: false` y `preview_urls: false`) y luego dominio custom **activo**:
> `https://negentmind.com` + `https://www.negentmind.com` (custom domains vía API,
> cert TLS auto-emitido; `/`→307 `/en`, `/en`+`/es` 200). Email Routing activo
> (MX `route*.mx.cloudflare.net`, SPF `_spf.mx.cloudflare.net`). El 301
> `www`→apex está implementado en `middleware.ts` (commit `4f58e7e`) y verificado
> en producción. Pendiente: pasarela de pago. Los `NEXT_PUBLIC_*` se **incrustan
> en build**: cambiar un flag exige nuevo deploy.
> Hechos comprobables y fecha de verificación: ver «Estado verificado» al final.

> **Corrección de premisa:** `@opennextjs/cloudflare` despliega en **Cloudflare
> Workers** (con assets estáticos), no en Cloudflare Pages. El reemplazo de
> `@cloudflare/next-on-pages` es este adaptador sobre Workers. Fuente:
> <https://opennext.js.org/cloudflare/get-started>. El sitio necesita runtime
> (usa `middleware.ts` para negociar `/` → `/en|/es`), así que no vale un export estático.

## 0. Estado de lanzamiento (por defecto)

| Flag | Valor inicial | Efecto |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://negentmind.com` | `metadataBase`, canonical, `robots.txt`, `sitemap.xml` |
| `NEXT_PUBLIC_HANDBOOK_URL` | vacío | Footer muestra «Handbook» con la marca `In preparation` / «En preparación» (`lib/content/*.ts` → `handbookPending`), sin enlace |
| `NEXT_PUBLIC_CONTACT_EMAIL_ENABLED` | `false` | Email como texto «Email not yet available. Find us on GitHub.» / «Correo aún no disponible…», sin `mailto`; buzón canónico en `CONTACT_EMAIL` (`contact@negentmind.com`) |

Todos se leen en un único módulo: `lib/site.ts`.

## 1. Comprar el dominio — ✅ HECHO (2026-11-28, Cloudflare Registrar)

1. ~~Registrar `negentmind.com`~~ — comprado en Cloudflare Registrar; DNS ya vive en Cloudflare.
2. Email Routing — ✅ activo (verificado 2026-11-30: MX `route1/2/3.mx.cloudflare.net`,
   SPF `v=spf1 include:_spf.mx.cloudflare.net ~all`). El buzón canónico del código es
   `contact@negentmind.com` (`CONTACT_EMAIL` en `lib/site.ts`). El flag
   `NEXT_PUBLIC_CONTACT_EMAIL_ENABLED` sigue en `false`: activarlo es una decisión de
   copy, no un bloqueo técnico.

## 2. Adaptador OpenNext (una vez, en `web/`)

```powershell
cd "C:\Users\Eros\Negent Mind\web"
npm install @opennextjs/cloudflare@latest
npm install --save-dev wrangler@latest
npx @opennextjs/cloudflare migrate   # crea wrangler.jsonc, open-next.config.ts, scripts
```

Revisar tras `migrate`:

- `wrangler.jsonc`: `"name": "negentmind-web"`, `compatibility_flags` incluye `nodejs_compat`,
  `compatibility_date` ≥ `2024-09-23`.
- `package.json` debe tener `preview` / `deploy` (`opennextjs-cloudflare build && … deploy`).
- Añadir `.open-next` y `.wrangler` a `web/.gitignore`.
- No hay `export const runtime = "edge"` en el código (verificado: no existe).

Prueba local en runtime Workers:

```powershell
npm run typecheck
npm run build
npm run preview          # opennextjs-cloudflare build && preview
```

## 3. Desplegar

Opción A — manual desde la máquina:

```powershell
npx wrangler login
npm run deploy
```

Opción B — Workers Builds (Git): Cloudflare → Workers & Pages → Create → Import a repository →
`NegentMind/web` (repo dedicado desde 2026-11-28; autorizar la GitHub App) → sin Root directory
(la raíz del repo es la raíz del proyecto) →
Build command `npx opennextjs-cloudflare build` → Deploy command `npx opennextjs-cloudflare deploy`.

## 4. Variables de entorno

Definirlas como **variables de build** (Workers Builds → Settings → Build → Variables) o en
`.env.production.local` si se despliega manualmente — `NEXT_PUBLIC_*` se resuelven en build,
no en runtime:

```env
NEXT_PUBLIC_SITE_URL=https://negentmind.com
NEXT_PUBLIC_HANDBOOK_URL=
NEXT_PUBLIC_CONTACT_EMAIL_ENABLED=false
```

## 5. Dominio personalizado — ✅ HECHO, con una regla pendiente

Worker → Settings → Domains & Routes → Add → Custom domain → `negentmind.com`
y `www.negentmind.com`.

**El 301 `www`→apex requiere una Redirect Rule de zona.** Antes vivía en
`middleware.ts`, pero el middleware ahora solo casa `/` y rutas sin locale: si
volviera a casar todo, cada visita entraría al Worker y el sitio prerenderizado
no se serviría como estático (`x-nextjs-cache: MISS` en cada request).

Configuración en el dashboard (Cloudflare → Rules → Redirect Rules → Create):

| Campo | Valor |
|---|---|
| When incoming requests match | `Hostname equals www.negentmind.com` |
| Then | Type: **Static** · URL: `https://negentmind.com` · **Preserve query string** |
| Status code | **301** |
| Preserve path suffix | **sí** (para que `/en/projects` → `/en/projects`) |

Hasta que exista la regla, `www.negentmind.com` sirve el sitio sin redirigir
(contenido duplicado para buscadores).
Verificar: `https://negentmind.com/robots.txt` y `/sitemap.xml` muestran el dominio final.

## 6. Estado verificado (2026-11-30)

Comprobado por HTTP/DNS contra producción, no por inspección del dashboard:

| Hecho | Evidencia |
|---|---|
| Apex en vivo | `GET https://negentmind.com/` → `307` a `https://negentmind.com/en` |
| `www` redirige a apex | `GET https://www.negentmind.com/` → `301` a `https://negentmind.com/` |
| Páginas bilingües sirven | `GET /en` → `200`; sitemap enumera 10 URLs (5 páginas × 2 locales) |
| Deploy en Cloudflare Workers vía OpenNext | respuesta con `x-opennext: 1`, `Server: cloudflare`, CSP y HSTS de `next.config.ts` |
| Comando de deploy real | `npm run deploy` (`opennextjs-cloudflare build && opennextjs-cloudflare deploy`) |
| Email Routing activo | MX `route1/2/3.mx.cloudflare.net`; TXT `v=spf1 include:_spf.mx.cloudflare.net ~all` |
| Gate de CI | `npm run typecheck` + `npm run build` en `.github/workflows/ci.yml`, último run verde (`db8a867`, 2026-11-30) |
| Un solo origen indexable | `wrangler.jsonc` fija `workers_dev: false` y `preview_urls: false`: el Worker no responde en `*.workers.dev` |
| Cache por capa | `public/_headers`: `/_next/static/*` inmutable 1 año; `/brand/*` y `/fonts/*` 30 días + `stale-while-revalidate`; `/og.png` 7 días |

### Corregido en el árbol, pendiente de medir en el dominio

Medido sobre `next build` + `next start` (producción local), no en Cloudflare:

| Caso | Resultado local |
|---|---|
| `/en/design-system` | `404` (el guard ya no corre dentro de un Suspense de `loading.tsx`) |
| `/foo`, `/EN`, `/blog` | `404` con la página con marca (rewrite del middleware al locale por defecto) |
| `/en/no-existe` | `404` con la página con marca (catch-all `[lang]/[...rest]`) |
| `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/manifest.webmanifest` | `200` con su `Content-Type` |
| `/brand/*`, `/fonts/*` | `200` (`image/avif`, `font/woff2`) |

Verificar en el dominio tras desplegar:

```powershell
curl -s -o /dev/null -w "%{http_code}`n" https://negentmind.com/en/no-existe
curl -s -o /dev/null -w "%{http_code}`n" https://negentmind.com/foo
curl -s -o /dev/null -w "%{http_code}`n" https://negentmind.com/en/design-system
curl -sI https://negentmind.com/og.png | Select-String "nosniff|Content-Security"
curl -sI https://negentmind.com/manifest.webmanifest | Select-String "Content-Type"
```

### Generación de imágenes

`npm run gen:images` produce las variantes del póster del hero en
`public/brand/orbital-poster-<ancho>.<hash>.{avif,webp}` y el manifiesto
`lib/generated/poster-variants.json`, que es lo que lee `hero-background.tsx`.
El hash es de contenido: si cambias `orbital-poster.webp`, vuelve a ejecutar el
comando y commitea los ficheros nuevos junto al manifiesto. Los antiguos se
borran solos.
