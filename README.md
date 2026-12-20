# DynoCore Website

Astro + TypeScript + Tailwind site. Pages are prerendered; the `/api/lead` endpoint runs on the Node adapter (standalone). Project background (brand, SEO, content rules) is in [PROJECT_CONTEXT.md](PROJECT_CONTEXT.md).

## Requirements

- Node.js 20.19+ or 22.12+ (Astro 5 requires a current LTS; `package.json` has no `engines` field)
- npm 9+

## Install

```bash
npm install
cp .env.example .env   # optional; PowerShell: Copy-Item .env.example .env
```

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Dev server at `http://localhost:4321` |
| `npm run check` | Type and Astro diagnostics (`astro check`) |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the built site locally |

## Environment Variables

Defined in `.env.example`; all are optional.

| Variable | Description |
|---|---|
| `SITE_URL` | Canonical site URL (default `https://dynocore.by`). Build-time. |
| `LEAD_WEBHOOK_URL` | Server-side webhook receiving leads. If empty, `/api/lead` validates and logs a simulated submission. |
| `PUBLIC_GA4_ID` | Google Analytics 4 ID. Build-time. |
| `PUBLIC_GTM_ID` | Google Tag Manager ID. Build-time. |
| `PUBLIC_YANDEX_METRIKA_ID` | Yandex Metrika counter ID. Build-time. |

`PUBLIC_*` and `SITE_URL` are applied at build, so rebuild after changing them.

## Build and Production Run

```bash
npm run build
HOST=0.0.0.0 PORT=4321 node ./dist/server/entry.mjs
```

Set `LEAD_WEBHOOK_URL` in the runtime environment. Static assets are served from `dist/client/` by the standalone server. RSS news are fetched at build time, so rebuild periodically to refresh them.

## Deploy / Adapter Swap

The default adapter is `@astrojs/node` (`mode: 'standalone'`) in `astro.config.mjs`. It works on any Node host, VPS or container.

To deploy elsewhere (Vercel, Netlify, Cloudflare), replace the adapter, since the lead endpoint needs server rendering:

```bash
npm uninstall @astrojs/node
npx astro add vercel   # or netlify / cloudflare
```

Then update the `adapter` field in `astro.config.mjs` (`output: 'static'` stays; `/api/lead` opts out via `prerender = false`).

## Folder Structure

```txt
src/
  components/   forms, icons, sections, seo, ui
  content/      MDX blog articles (+ content.config.ts)
  data/         site config, services, brands, cities, prices, news sources
  layouts/      BaseLayout.astro
  lib/          analytics, forms (Zod), news (RSS), schema, seo
  pages/        routes, robots.txt, api/lead
  styles/       global.css
public/         logos, favicon, OG and fallback images
```
