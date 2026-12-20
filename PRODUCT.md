# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Belarusian, Russian-speaking car owners, mostly non-experts:
- owners of petrol and diesel cars lacking torque or response;
- owners of VAG, BMW, Mercedes, Skoda, Volvo, Toyota, Lexus, Ford, Renault, Peugeot/Citroen, Geely/Belgee, Haval, Chery;
- commercial-vehicle owners;
- customers with EGR, DPF/FAP, AdBlue/SCR issues who need the right scenario after diagnostics.

They compare shops on price, safety, reviews and real results, and are ready to leave a phone or messenger lead.

## Product Purpose
SEO-driven lead-generation site for DynoCore, an ECU chip-tuning service in Belarus (`https://dynocore.by`, locale `ru_BY`). Multi-page, not a landing page: each commercial intent ranks on its own page. Success is qualified leads (ECU remapping, diagnostics, EGR/DPF/FAP/AdBlue/SCR solutions, consultation on safe power gains) through the short contact form.

## Positioning
Engineering ECU calibration with diagnostics before work, a stock-file backup, a transparent process and clear warranty terms. Offer: ECU tuning with diagnostics, tuning-potential assessment and a stock-file backup. (Confirmed as inferred; no own-dyno or certification claim recorded.)

## Operating Context
Visitors arrive from search, evaluate trust and price, then submit a lead (brand, model, engine, year, goal, phone + messenger). Leads go to a webhook (`LEAD_WEBHOOK_URL`). Analytics: GA4, GTM, Yandex Metrika. Details in Lead Funnel below.

## Capabilities and Constraints
- Astro 5 static pages, `@astrojs/node` standalone for `/api/lead`; React islands only for the form; Tailwind 3 (see Tech Stack).
- Data-driven service and city pages with unique content per entry; no cannibalization between pages.
- Emissions-system (EGR, DPF/FAP, AdBlue/SCR) pages must not promote "removing emissions at any cost": diagnostics first; priority on working factory systems for road vehicles; repair, cleaning, replacement, adaptation and software work are distinct scenarios; the outcome depends on vehicle condition, usage and applicable regulations.
- Never promise passing technical inspection, absence of consequences, permanent fixes, identical results for all cars, or guaranteed figures/timings.
- Home hero copy: no gain figures (%, hp, Nm), prices, timings, specific car brands/models or guaranteed results. Use abstract wording (diagnostics, response, torque delivery, parameter control, ECU calibration, backup).
- Reviews, cases, ratings and before/after charts must be real; no fabricated `Review`/`AggregateRating`.
- Personal data: consent required; VIN/photo of registration papers optional with an explanation; VIN is not forwarded to the webhook.
- RSS news: excerpt, source and link only; no full third-party texts.
- Contacts, address, messengers in `src/data/site.ts` are placeholders.

## Brand Commitments
Name `DynoCore`. Slogan: "Точная настройка мощности. Без лишнего риска." Home H1: "Брось вызов стоку: почувствуй характер двигателя заново." Tone: professional, confident, technological, understandable to non-experts; no garage kitsch (flames, checkered flags), no unverifiable promises ("safe for any car", "guaranteed fuel savings"). Palette, typography, visual style and motion are defined in `DESIGN.md`, the single source of visual truth.

## Evidence on Hand
Logos, favicon, `og-default.svg`, `news-fallback.svg` in `public/`. Absent, not to be fabricated: real service photos, map, УНП, reviews, ratings, verified cases, warranty terms. Add when available: УНП, real address, map, working hours, service/equipment photos, real reviews, warranty terms with exclusions, real logs/results.

## Product Principles
1. Trust over hype: no unverifiable claims.
2. Diagnostics and backup come before any modification.
3. One intent, one page.
4. Explain for non-experts; keep the path to a lead short.
5. Only real proof (cases, reviews, data).

## Accessibility & Inclusion
Russian-language content; animations respect `prefers-reduced-motion`. Last Lighthouse accessibility score: 96.

## SEO and Page Structure

Principle: one keyword group, one unique landing page; no cannibalization between home, services and cities.

Query clusters: chip tuning Belarus/Minsk (incl. diesel and petrol cars, Stage 1/2), ECU flashing, "удаление экологии" diagnostic cluster (EGR, DPF/FAP, AdBlue/SCR), pricing queries. All chip-tuning queries are covered by the single `/chip-tuning/` page.

| URL | Source | Purpose |
|---|---|---|
| `/` | `pages/index.astro` | Home, general lead funnel |
| `/chip-tuning/` | `data/services.ts` via `pages/[slug].astro` | Main service: chip tuning for diesel and petrol cars, Stage 1/2 |
| `/diagnostika-egr/` | same | EGR diagnostics/solutions |
| `/problemy-dpf-fap/` | same | DPF/FAP diagnostics/solutions |
| `/diagnostika-adblue-scr/` | same | AdBlue/SCR diagnostics/solutions |
| `/goroda/[city]/` | `data/cities.ts` | City pages (minsk) |
| `/ceny/` | `data/prices.ts` | Prices |
| `/raboty/` | `pages/raboty.astro` | Cases |
| `/blog/`, `/blog/[slug]/` | MDX collection | Expert articles |
| `/kontakty/` | `pages/kontakty.astro` | Contacts, NAP, messengers |
| `/politika-konfidencialnosti/` | `pages/politika-konfidencialnosti.astro` | Privacy policy (draft, `noindex`) |
| `/robots.txt` | `pages/robots.txt.ts` | Robots |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Sitemap |

- No separate diesel/petrol or Stage 1/Stage 2 pages, service entries or redirects; the site is not indexed yet.
- Main navigation (`data/site.ts`): Чип-тюнинг (`/chip-tuning/`), DPF / EGR / AdBlue (→ `/diagnostika-egr/`, also active on DPF/FAP and AdBlue/SCR pages), Цены, Работы, Блог, Контакты. Footer adds DPF/FAP, AdBlue/SCR.
- On-page: unique `title`, `description`, `h1`; canonical; OpenGraph (`og:locale`, default image `public/og-default.svg`); FAQ on commercial pages; internal linking; optional `noindex` flag in `BaseLayout`.
- JSON-LD (`lib/schema.ts`): `Organization`, `WebSite` (with `SearchAction`), `AutoRepair`, `Service`, `FAQPage`, `BreadcrumbList`. `Review`/`AggregateRating` only with real reviews on the page (currently none).

## Services and Content Structure

Service pages (`chip-tuning`, `diagnostika-egr`, `problemy-dpf-fap`, `diagnostika-adblue-scr`) share a block structure: first screen (service + key benefit), problem, solution, system operating principle, what the customer gets, when it is needed (symptoms), FAQ.

Home page has one services section ("Услуги", h2 "Чип-тюнинг и диагностика DPF, EGR, AdBlue") with four equal clickable cards: Чип-тюнинг, DPF/FAP, EGR, AdBlue/SCR.

Blog articles (`src/content/blog/`): `kak-prohodit-chip-tuning.mdx`, `egr-dpf-adblue-diagnostika.mdx`.

Content should explain: what chip tuning is, its benefits and limits, when it should not be done, the diagnostics/flashing process, the importance of a stock-file backup, price factors, effects on inspection/warranty/engine life, and why DynoCore.

## Lead Funnel

- Primary CTA: "Связаться". Short form (`LeadForm.tsx`): brand, model, engine, year → goal → phone + messenger → optional VIN and comment → mandatory consent.
- Messenger options: telegram, viber, whatsapp, instagram, phone.
- UTM parameters captured client-side (`sessionStorage`) and sent with the lead.
- Anti-spam: honeypot field `website` (must be empty). Turnstile is not implemented.
- `POST /api/lead` validates with Zod, drops honeypot submissions silently, strips the raw VIN (only a `vinProvided` flag is forwarded), then forwards to `LEAD_WEBHOOK_URL`; without it, logs a simulated submission server-side. Webhook failures are logged and do not fail the response.
- Analytics: GA4, GTM, Yandex Metrika via optional public env IDs; form submit/error/validation events and CTA/messenger/RSS clicks via lightweight tracking attributes.

## News Block (RSS)

"Последние новости в мире чип-тюнинга" (`NewsBlock.astro`, `lib/news.ts`, `data/newsSources.ts`):

- Sources: tuningblog.eu, Viezu, Fast Car, Motor1 (aftermarket tuning), autoevolution (tuning), Auto Onliner.
- Fetched at build time with `rss-parser` (up to 8 entries per feed), normalized to `NewsItem`, deduplicated by URL, filtered by relevance keywords (ECU, remap, tuning, diesel, DPF, EGR, AdBlue, performance, software, Russian equivalents), limited to 6 by default.
- Only a short excerpt (≤220 chars), source name, date and an external "read at source" link are shown; images only from RSS or the local `public/news-fallback.svg`.
- If feeds fail, three static source-linked fallback items are shown.
- News items are not indexable pages and do not count as unique site content.

## Tech Stack

- Astro 5 (`output: 'static'` with `@astrojs/node` in `standalone` mode), TypeScript, Tailwind CSS 3 (`@astrojs/tailwind`, `applyBaseStyles: false`).
- Content: Astro Content Collections (`blog`, MDX via `@astrojs/mdx`). Schema: `title`, `description`, `pubDate`, optional `updatedDate`, `author` (default "DynoCore"), `tags`.
- React 19 islands only for interactivity (`LeadForm.tsx`, `MessengerIcon.tsx`).
- Three.js (`three`) only for the lazy-loaded home hero map (see Architecture).
- Validation: Zod 4. RSS: `rss-parser`. SEO: `@astrojs/sitemap`.
- Only `/api/lead` is server-rendered (`prerender = false`); all other pages are prerendered.

## Architecture

```txt
src/
  components/{forms,icons,sections,seo,ui}
  content/blog/*.mdx         content.config.ts (blog collection)
  data/                      site, services, cities, prices, newsSources
  layouts/BaseLayout.astro   head, SEO meta, analytics, JSON-LD
  lib/                       analytics, forms (Zod schema), news, schema, seo
  pages/                     index, [slug], goroda/[city], blog/*, ceny, raboty, kontakty, politika-konfidencialnosti, robots.txt, api/lead
  scripts/                   hero-map.ts (three.js, lazy), hero-map-shape.ts
  styles/global.css          global + home-hero-* styles
public/                      logos, favicon, og-default.svg, news-fallback.svg
```

Data-driven pages: services and cities are generated from typed arrays in `src/data/`; new entries must have unique content (cities only where service is real).

Home hero (`HomeHero.astro`): h1, lead, CTAs "Рассчитать для моего авто" (`data-hero-map-cta`) and "Как проходит настройка", trust chips. On the right is a borderless decorative Three.js calibration map island (`HeroCalibrationMap.astro` + `src/scripts/hero-map.ts`):
- `three` is a lazy chunk loaded when the hero is visible and the browser is idle;
- rendering pauses offscreen and in a hidden tab;
- `prefers-reduced-motion` gives a static frame; inline SVG fallback if WebGL is unavailable;
- `aria-hidden`, no figures;
- CTA hover/focus switches the map to its taller "calibrated" state.

## Data Model

- `ServicePage` (`data/services.ts`): `slug`, SEO fields (`title`, `description`, `h1`), info blocks, system principle, FAQ (`FaqItem`), related links.
- `CityPage` (`data/cities.ts`): `slug`, `name`, SEO fields and unique content blocks.
- `NewsSource` / `NewsItem` (`data/newsSources.ts`): `name`, `url` / `title`, `url`, `source`, `date`, `excerpt`, optional `image`.
- Lead (`lib/forms.ts`, `leadSchema`): `brand`, `model`, `engine`, `year` (19xx/20xx), `goal`, `phone`, `messenger`, optional `vin`, `comment` (≤700), `consent` (must be `true`), honeypot `website`, `page`, `utm`.
- Site config (`data/site.ts`): name, slogan, description, URL, locale, phone, email, address, working hours, messenger links; `mainNav`, `footerNav`.

## Environment Variables

`SITE_URL` (canonical URL, default `https://dynocore.by`), `LEAD_WEBHOOK_URL`, `PUBLIC_GA4_ID`, `PUBLIC_GTM_ID`, `PUBLIC_YANDEX_METRIKA_ID`, all optional. See `README.md`.

## Lighthouse (local preview)

Performance 85, Accessibility 96, Best Practices 96, SEO 100.

## Known Limitations

- Contacts, messengers and address in `src/data/site.ts` are placeholders (phone `+375 29 000-00-00`, address "уточняется").
- Real service photos, map, УНП, reviews, ratings and verified cases are not yet added.
- Privacy policy is a draft pending legal review.
- RSS sources may be unavailable at build time; fallback previews are then shown.
- `/api/lead` needs a server runtime (Node adapter); static-only hosting cannot accept leads.
