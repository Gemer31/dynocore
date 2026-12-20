# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Belarusian owners of petrol, diesel and commercial vehicles (VAG, BMW, Mercedes, Toyota, Geely/Belgee, etc.) who lack torque or response, or have EGR, DPF/FAP, AdBlue/SCR issues. They compare shops on price, safety, reviews and real results, and are ready to leave a phone or messenger lead. Mostly non-experts; Russian-language.

## Product Purpose
SEO-driven lead-generation site for DynoCore, an ECU chip-tuning service in Belarus (`https://dynocore.by`, locale `ru_BY`). Each commercial intent ranks on its own page. Success is qualified leads through the short contact form.

## Positioning
Engineering ECU calibration with diagnostics before work, a stock-file backup, a transparent process and clear warranty terms. (Confirmed as inferred; no own-dyno or certification claim recorded.)

## Operating Context
Visitors arrive from search, evaluate trust and price, then submit a lead (brand, model, engine, year, goal, phone + messenger). Leads go to a webhook (`LEAD_WEBHOOK_URL`). Analytics: GA4, GTM, Yandex Metrika.

## Capabilities and Constraints
- Astro 5 static pages, `@astrojs/node` standalone for `/api/lead`; React islands only for the form; Tailwind 3.
- Data-driven service, brand and city pages with unique content per entry; no cannibalization between pages.
- Emissions-system (EGR, DPF/FAP, AdBlue/SCR) pages: diagnostics first, priority on working factory systems, no "removal at any cost".
- Never promise inspection passing, guaranteed figures/timings, or identical results for all cars. Home hero has no gain figures, prices, timings or specific car models.
- Reviews, cases, ratings and before/after charts must be real; no fabricated `AggregateRating`.
- Consent required for personal data; VIN is not forwarded to the webhook.
- RSS news: excerpt, source and link only.
- Contacts, address, messengers in `src/data/site.ts` are placeholders.

## Brand Commitments
Name `DynoCore`. Slogan: "Точная настройка мощности. Без лишнего риска." Tone: professional, confident, technological, understandable to non-experts; no garage kitsch. Existing palette and fonts are recorded in `PROJECT_CONTEXT.md`.

## Evidence on Hand
Logos, favicon, `og-default.svg`, `news-fallback.svg` in `public/`. Absent, not to be fabricated: real service photos, map, УНП, reviews, ratings, verified cases, warranty terms.

## Product Principles
1. Trust over hype: no unverifiable claims.
2. Diagnostics and backup come before any modification.
3. One intent, one page.
4. Explain for non-experts; keep the path to a lead short.
5. Only real proof (cases, reviews, data).

## Accessibility & Inclusion
Russian-language content; animations respect `prefers-reduced-motion`. Last Lighthouse accessibility score: 96.
