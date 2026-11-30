# DEPLOY.md — puesta en producción de `web/`

Runbook para el fundador. Ningún paso lo ejecuta un agente.

> **ESTADO: web EN VIVO en `negentmind.com` (2026-11-29).**
> Dominio `negentmind.com` comprado en Cloudflare Registrar (2026-11-28).
> El 29-11-2026 se instaló `@opennextjs/cloudflare@1.20.18` + `wrangler`, se crearon
> `wrangler.jsonc`, `open-next.config.ts` y `public/_headers`, se añadieron los
> scripts `preview`/`deploy`/`upload`/`cf-typegen`, y `opennextjs-cloudflare build`
> **pasa (exit 0)**. `next/image` quedó en `unoptimized` (el poster es .webp; la
> ruta optimizada requeriría Cloudflare Images y rompería la CSP `img-src 'self'`).
> Smoke deploy en `workers.dev` verificado y luego dominio custom **activo**:
> `https://negentmind.com` + `https://www.negentmind.com` (custom domains vía API,
> cert TLS auto-emitido; `/`→307 `/en`, `/en`+`/es` 200). Email Routing configurado
> por el fundador (MX `route*.mx.cloudflare.net`, SPF `_spf.mx.cloudflare.net`).
> Pendiente: redirect 301 `www`→apex (Redirect Rule o middleware) y pasarela de
> pago. Los `NEXT_PUBLIC_*` se **incrustan en build**: cambiar un flag exige nuevo deploy.

> **Corrección de premisa:** `@opennextjs/cloudflare` despliega en **Cloudflare
> Workers** (con assets estáticos), no en Cloudflare Pages. El reemplazo de
> `@cloudflare/next-on-pages` es este adaptador sobre Workers. Fuente:
> <https://opennext.js.org/cloudflare/get-started>. El sitio necesita runtime
> (usa `middleware.ts` para negociar `/` → `/en|/es`), así que no vale un export estático.

## 0. Estado de lanzamiento (por defecto)

| Flag | Valor inicial | Efecto |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://negentmind.com` | `metadataBase`, canonical, `robots.txt`, `sitemap.xml` |
| `NEXT_PUBLIC_HANDBOOK_URL` | vacío | Footer muestra "Handbook — publishing December 2026" sin enlace |
| `NEXT_PUBLIC_CONTACT_EMAIL_ENABLED` | `false` | Email como texto "(available once negentmind.com is live)" + enlace a GitHub; sin `mailto` |

Todos se leen en un único módulo: `lib/site.ts`.

## 1. Comprar el dominio — ✅ HECHO (2026-11-28, Cloudflare Registrar)

1. ~~Registrar `negentmind.com`~~ — comprado en Cloudflare Registrar; DNS ya vive en Cloudflare.
2. Pendiente asociado (fuera de este runbook): Email Routing para `negent@` y `security@`
   en el dashboard de Cloudflare, requisito para activar `NEXT_PUBLIC_CONTACT_EMAIL_ENABLED`.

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

## 5. Dominio personalizado

Worker → Settings → Domains & Routes → Add → Custom domain → `negentmind.com`
(y `www.negentmind.com` con redirección 301 a apex, vía Redirect Rule).
Verificar: `https://negentmind.com/robots.txt` y `/sitemap.xml` muestran el dominio final.
