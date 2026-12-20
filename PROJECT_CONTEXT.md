# DynoCore — Project Context

## Purpose

SEO-driven lead-generation website for ECU chip-tuning services in Belarus (Russian-language, locale `ru_BY`, default domain `https://dynocore.by`). The goal is to collect leads from car owners who need ECU remapping, diagnostics, EGR/DPF/FAP/AdBlue/SCR solutions or a consultation on safe power gains.

It is a multi-page site, not a single landing page: each commercial intent ranks on its own page.

## Brand and Positioning

- Name: `DynoCore`. Slogan: "Точная настройка мощности. Без лишнего риска."
- Home H1: "Брось вызов стоку: почувствуй характер двигателя заново."
- Positioning: engineering ECU calibration with a transparent process, diagnostics before work, a backup of the factory program, and clear warranty terms.
- Offer: ECU tuning with diagnostics, tuning-potential assessment and a stock-file backup.
- Tone: professional, confident, technological, understandable for non-experts. No garage kitsch (flames, checkered flags), no unverifiable promises ("safe for any car", "guaranteed fuel savings").
- Home hero copy constraints: no gain figures (%, hp, Nm), no prices or timings, no specific car brands/models, no guaranteed results. Use abstract wording (diagnostics, response, torque delivery, parameter control, ECU calibration, backup).
- Visual style: dark, premium, engineering-lab look. Palette (Tailwind tokens): `ink #080B10`, `graphite #111827`, `steel #1E3A5F`, `blue #2F80ED` (main accent), `gold #C8A96A`, `text #E5E7EB`, `muted #9CA3AF`, `success #22C55E`. Fonts: Manrope/Inter (sans), IBM Plex Mono (technical figures). Animations are CSS/SVG, plus one lazy-loaded Three.js hero island; all respect `prefers-reduced-motion`.
- Home hero (`HomeHero.astro`): h1, lead, CTAs "Рассчитать для моего авто" (`data-hero-map-cta`) and "Как проходит настройка", trust chips. On the right is a borderless decorative Three.js calibration map island (`HeroCalibrationMap.astro` + `src/scripts/hero-map.ts`): `three` is a lazy chunk loaded when the hero is visible and the browser is idle; rendering pauses offscreen/in a hidden tab; `prefers-reduced-motion` gives a static frame; inline SVG fallback if WebGL is unavailable; `aria-hidden`, no figures. CTA hover/focus switches the map to its taller "calibrated" state.

## Audience

- Owners of diesel and petrol cars lacking torque/response.
- Owners of VAG, BMW, Mercedes, Audi, Skoda, Volvo, Toyota, Lexus, Ford, Renault, Peugeot/Citroen, Geely/Belgee, Haval, Chery.
- Commercial-vehicle owners.
- Customers with EGR, DPF/FAP, AdBlue/SCR issues who need a correct scenario after diagnostics.
- Users comparing price, safety, reviews and real results.

## SEO and Page Structure

Principle: one keyword group — one unique landing page; no cannibalization between home, services, brands and cities.

Query clusters: chip tuning Belarus/Minsk, ECU flashing, diesel/petrol chip tuning, Stage 1/2 (handled inside the main service page), "удаление экологии" diagnostic cluster (EGR, DPF/FAP, AdBlue/SCR), pricing queries, brand queries.

| URL | Source | Purpose |
|---|---|---|
| `/` | `pages/index.astro` | Home, general lead funnel |
| `/chip-tyuning/` | `data/services.ts` via `pages/[slug].astro` | Main service |
| `/chip-tyuning-dizel/` | same | Diesel cars |
| `/chip-tyuning-benzin/` | same | Petrol cars |
| `/diagnostika-egr/` | same | EGR diagnostics/solutions |
| `/problemy-dpf-fap/` | same | DPF/FAP diagnostics/solutions |
| `/diagnostika-adblue-scr/` | same | AdBlue/SCR diagnostics/solutions |
| `/marki/[brand]/` | `data/brands.ts` | Brand pages (bmw, audi, volkswagen, mercedes) |
| `/goroda/[city]/` | `data/cities.ts` | City pages (minsk) |
| `/ceny/` | `data/prices.ts` | Prices |
| `/raboty/` | `pages/raboty.astro` | Cases |
| `/blog/`, `/blog/[slug]/` | MDX collection | Expert articles |
| `/kontakty/` | `pages/kontakty.astro` | Contacts, NAP, messengers |
| `/robots.txt` | `pages/robots.txt.ts` | Robots |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Sitemap |

- `/stage-1` and `/stage-2` are 301-style redirects (configured in `astro.config.mjs`) to `/chip-tyuning`. There are no separate Stage 1/Stage 2 service pages or service entries.
- Main navigation: Чип-тюнинг, Удаление экологии (→ `/diagnostika-egr/`), Цены, Работы, Блог, Контакты. Footer adds Дизель, Бензин, DPF/FAP, AdBlue/SCR.
- On-page: unique `title`, `description`, `h1`; canonical; OpenGraph (`og:locale`, default image `public/og-default.svg`); FAQ on commercial pages; internal linking; optional `noindex` flag in `BaseLayout`.
- JSON-LD (`lib/schema.ts`): `Organization`, `WebSite` (with `SearchAction`), `AutoRepair`, `Service`, `FAQPage`, `BreadcrumbList`. `Review`/`AggregateRating` are used only with real reviews on the page (currently none).

## Services and Content Structure

Service pages (`chip-tyuning`, `chip-tyuning-dizel`, `chip-tyuning-benzin`, `diagnostika-egr`, `problemy-dpf-fap`, `diagnostika-adblue-scr`) share a block structure: first screen (service + key benefit), problem, solution, system operating principle, what the customer gets, when it is needed (symptoms), FAQ.

Home page groups services into two blocks: "Программная оптимизация (чип-тюнинг)" (wide card) and "Экологические системы дизеля" (DPF/FAP, EGR, AdBlue/SCR cards with a systems-interaction diagram).

Content should explain: what chip tuning is, its benefits and limits, when it should not be done, the diagnostics/flashing process, the importance of a stock-file backup, price factors, effects on inspection/warranty/engine life, and why DynoCore.

## Lead Funnel

- Primary CTA: "Связаться". Short form (`LeadForm.tsx`): brand, model, engine, year → goal → phone + messenger → optional VIN and comment → mandatory consent.
- Messenger options: telegram, viber, whatsapp, instagram, phone.
- UTM parameters captured client-side (`sessionStorage`) and sent with the lead.
- Anti-spam: honeypot field `website` (must be empty). Turnstile is not implemented.
- `POST /api/lead` validates with Zod, drops honeypot submissions silently, strips the raw VIN (only `vinProvided` flag is forwarded), then forwards to `LEAD_WEBHOOK_URL`; without it, logs a simulated submission server-side. Webhook failures are logged and do not fail the response.
- Analytics: GA4, GTM, Yandex Metrika via optional public env IDs; form submit/error/validation events and CTA/messenger/RSS clicks via lightweight tracking attributes.

## News Block (RSS)

"Последние новости в мире чип-тюнинга" (`NewsBlock.astro`, `lib/news.ts`, `data/newsSources.ts`):

- Sources: tuningblog.eu, Viezu, Fast Car, Motor1 (aftermarket tuning), autoevolution (tuning), Auto Onliner.
- Fetched at build time with `rss-parser` (up to 8 entries per feed), normalized to `NewsItem`, deduplicated by URL, filtered by relevance keywords (ECU, remap, tuning, diesel, DPF, EGR, AdBlue, performance, software, Russian equivalents), limited to 6 by default.
- Only a short excerpt (≤220 chars), the source name, date and an external "read at source" link are shown; images only from RSS or the local `public/news-fallback.svg`.
- If feeds fail, three static source-linked fallback items are shown.
- News items are not indexable pages and are not counted as unique site content.

## Tech Stack

- Astro 5 (`output: 'static'` with `@astrojs/node` in `standalone` mode), TypeScript, Tailwind CSS 3 (`@astrojs/tailwind`, `applyBaseStyles: false`).
- Content: Astro Content Collections (`blog`, MDX via `@astrojs/mdx`). Schema: `title`, `description`, `pubDate`, optional `updatedDate`, `author` (default "DynoCore"), `tags`.
- React 19 islands only for interactivity (`LeadForm.tsx`, `MessengerIcon.tsx`).
- Three.js (`three`) only for the lazy-loaded home hero map (`src/scripts/hero-map.ts`).
- Validation: Zod 4. RSS: `rss-parser`. SEO: `@astrojs/sitemap`.
- Only `/api/lead` is server-rendered (`prerender = false`); all other pages are prerendered.

## Architecture

```txt
src/
  components/{forms,icons,sections,seo,ui}
  content/blog/*.mdx         content.config.ts (blog collection)
  data/                      site, services, brands, cities, prices, newsSources
  layouts/BaseLayout.astro   head, SEO meta, analytics, JSON-LD
  lib/                       analytics, forms (Zod schema), news, schema, seo
  pages/                     index, [slug], marki/[brand], goroda/[city], blog/*, ceny, raboty, kontakty, robots.txt, api/lead
  scripts/                   hero-map.ts (three.js, lazy), hero-map-shape.ts
  styles/global.css          global + home-hero-* styles
public/                      logos, favicon, og-default.svg, news-fallback.svg
```

Data-driven pages: services, brands and cities are generated from typed arrays in `src/data/`; new entries must have unique content (no copied text between brands; cities only where service is real). `LogoIntro.astro` exists but is not used on the home page.

## Data Model

- `ServicePage` (`data/services.ts`): `slug`, SEO fields (`title`, `description`, `h1`), info blocks, system principle, FAQ (`FaqItem`), related links.
- `BrandPage` (`data/brands.ts`) and `CityPage` (`data/cities.ts`): `slug`, `name`, SEO fields and unique content blocks.
- `NewsSource` / `NewsItem` (`data/newsSources.ts`): `name`, `url` / `title`, `url`, `source`, `date`, `excerpt`, optional `image`.
- Lead (`lib/forms.ts`, `leadSchema`): `brand`, `model`, `engine`, `year` (19xx/20xx), `goal`, `phone`, `messenger`, optional `vin`, `comment` (≤700), `consent` (must be `true`), honeypot `website`, `page`, `utm`.
- Site config (`data/site.ts`): name, slogan, description, URL, locale, phone, email, address, working hours, messenger links, navigation. Current contact values are placeholders.

## Content and Compliance Constraints

- EGR, DPF/FAP and AdBlue/SCR pages must not promote "removing emissions at any cost". Required framing: diagnostics first; priority on working factory systems for road vehicles; repair, cleaning, replacement, adaptation and software work are distinct scenarios; the outcome depends on vehicle condition, usage and applicable regulations.
- Never promise passing technical inspection, absence of consequences, permanent fixes, identical results for all cars, or guaranteed figures/timings.
- Cases, reviews, before/after charts and ratings must be real; no fictional reviews or `AggregateRating` without confirmed data.
- Aggregated RSS content: no full third-party texts; always show source and link.
- Personal data: consent required; VIN/photo of registration papers optional with an explanation; VIN is not forwarded to the webhook.
- Trust elements to add when available: УНП, address, map, working hours, service/equipment photos, real reviews, warranty terms with exclusions, real logs/results.

## Environment Variables

`SITE_URL` (canonical URL, default `https://dynocore.by`), `LEAD_WEBHOOK_URL`, `PUBLIC_GA4_ID`, `PUBLIC_GTM_ID`, `PUBLIC_YANDEX_METRIKA_ID` — all optional.

## Lighthouse (local preview)

Performance 85, Accessibility 96, Best Practices 96, SEO 100.

## Known Limitations

- Contacts, messengers and address in `src/data/site.ts` are placeholders (phone `+375 29 000-00-00`, address "уточняется").
- Real service photos, map, УНП, reviews, ratings and verified cases are not yet added.
- RSS sources may be unavailable at build time; fallback previews are then shown.
- `/api/lead` needs a server runtime (Node adapter); static-only hosting cannot accept leads.
