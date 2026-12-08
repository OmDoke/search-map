# PHASES — build order

Rule: finish a phase's **Done when** checks before you start the next one. Don't pull
later-phase features in early. Update the status column as you go.

| Phase | Goal | Status |
|---|---|---|
| 0 | Project setup + design tokens | ✅ code done · ☐ deploy to Vercel |
| 1 | Static MVP: map, list, drawer, search with seed data (no backend) | ✅ |
| 2 | Real data: ingestion + Weekend Score V3 + place pages | ✅ (snapshot in repo instead of Supabase reads, D-012) |
| 3 | Trust + growth: own search tracking, ranking, share, basic alerts | ✅ code done · ☐ Sentry, Vercel Analytics, Lighthouse CI |
| 4 | Community reports + accuracy card + launch | ✅ code done · ☐ needs a Supabase project to switch on |
| 5 | Later: personalization, business dashboard, PWA offline, paid data | ☐ |

**To go live (all free tiers):**
1. Supabase → New project → region **South Asia (Mumbai) `ap-south-1`** → SQL Editor → paste and run `supabase/schema.sql`.
2. Supabase → Authentication → Sign In / Providers → Email: on (phone stays off). Under Email Templates → "Magic Link",
   include `{{ .Token }}` in the body so users get a code, e.g. `Your Weekend Map code: {{ .Token }}`.
3. Vercel → import repo (`vercel.json` pins functions to **`bom1` Mumbai**, the closest region to Pune) → add env vars from `.env.example`.
4. GitHub → Settings → Secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (+ `RESEND_API_KEY`, `ALERT_FROM_EMAIL` for alerts); Variables: `NEXT_PUBLIC_SITE_URL`.
5. Optional: SerpApi free account → add `SERPAPI_KEY` as a GitHub secret to switch on weekly Google Trends.
6. Optional: Upstash Redis (Mumbai region) for rate limiting; Resend for alert emails. The built-in Supabase mailer is rate-limited
   (a few emails/hour). When reports grow, set Resend as custom SMTP in Supabase → Auth → SMTP.

Without any of these the site still runs; reports and alerts show "opening soon" / "not switched on yet".

Not built yet: `/styleguide` page, Sentry, Lighthouse CI, swipe-to-close on the mobile sheet, mr.wikipedia pageviews.

---

## Phase 0 — Setup (½–1 day)
- [ ] `pnpm create next-app` with TypeScript, App Router, `src/`, Tailwind v4, ESLint
- [ ] TS strict, path alias `@/*`, Prettier, Vitest
- [ ] Design tokens in `src/app/globals.css` (`@theme`): colors, radii, shadows, type scale (DESIGN.md §1)
- [ ] Fonts via `next/font`: Instrument Serif (display), Geist (UI), Mukta (Devanagari, subset)
- [ ] `@next/bundle-analyzer` + `pnpm analyze` script
- [ ] GitHub Actions: lint + typecheck + test + build on PR
- [ ] Deploy empty shell to Vercel
**Done when:** the empty page deploys, Lighthouse mobile ≥ 95, tokens render on a `/styleguide` dev page.

## Phase 1 — Static MVP (Week 1)
Data comes from `src/data/places.json` (52 places: 11 cities, 16 tourist, 15 forts, 10 religious)
with *mock* scores. No database yet.
- [ ] Seed `places.json`: id, slug, name {en, mr}, category, district, lat, lng, aliases[]
- [ ] Layout: top bar, hero strip, filter chips (Server Components)
- [ ] Map: MapLibre + OpenFreeMap muted style, Maharashtra boundary line, pins (ink pill + saffron dot when hot), lazy loaded with a skeleton
- [ ] Ranked list + Top 10 section, synced with the map (hover ↔ highlight)
- [ ] Detail drawer: right panel on desktop / bottom sheet on mobile, URL state `?place=lonavala`
- [ ] Command search: MiniSearch index, aliases, Roman↔Devanagari, ⌘K and `/`, keyboard navigation
- [ ] Bento grid with mock data
- [ ] Loading, empty, error and offline states for every section
**Done when:** works at 360px width, search finds `lonavle` → Lonavala, first-load JS < 150KB (without map), LCP < 2s on throttled 4G.

## Phase 2 — Real data (Week 2)
- [ ] Supabase project: tables from ARCHITECTURE.md §4, `pg_trgm` + `unaccent`
- [ ] Ingestion worker `ingest/` run by GitHub Actions cron:
  - Wikimedia pageviews (en + mr), daily
  - Open-Meteo forecast, every 3 hours
  - Holiday / long-weekend calendar from `src/data/holidays.json`
- [ ] `src/lib/score.ts`: Weekend Score V3 with renormalization + unit tests
- [ ] Daily score job writes `score_history`
- [ ] Home + `/place/[slug]` (52 pages) static with `generateStaticParams` + ISR `revalidate = 900`
- [ ] `GET /api/places` and `GET /api/places/[id]` route handlers, cached
**Done when:** scores update without a deploy, the page shows "Based on N signals" correctly when one source fails, and all third-party calls happen only in `ingest/`.

## Phase 3 — Trust + growth (Week 3)
- [ ] Anonymous `search_events` + pin-click logging (`POST /api/events`, batched, `sendBeacon`)
- [ ] Search ranking formula + intent chips ("kille pune javal", "beach weekend")
- [ ] Trust layer: Estimated label + tooltip, source chips, last/next update, yellow "data delayed" banner
- [ ] Share on WhatsApp (text + link to the place page; OG image via `next/og`)
- [ ] Basic alerts (email or web push, decide in DECISIONS)
- [ ] Sentry + Vercel Analytics + Lighthouse CI budget
**Done when:** the trust UI is on every number and Lighthouse CI fails PRs that break the budget.

## Phase 4 — Community + launch (Week 4)
- [ ] Supabase phone OTP login (only needed to report; viewing needs no login)
- [ ] 1-click report: Gardi / Weather / Road. Limit 1 per user per place per 3 hours (Upstash rate limit), spam filter, admin flag
- [ ] Community pulse bento card. Community weight is 0 when a place has < 5 reports
- [ ] Accuracy card (Beta): Friday prediction vs weekend actual
- [ ] Privacy policy, data delete, consent (DPDP)
- [ ] Final performance pass, then launch
**Done when:** reports are rate-limited and moderated, and the privacy page is live.

## Phase 5 — Later (not MVP)
Onboarding (city + interests), "My Weekend List", Hindi, PWA offline map, itinerary/cab/hotel integrations,
business dashboard (₹499/mo), official Google Trends API / DataForSEO. Before monetizing: Vercel Pro and
the Open-Meteo commercial plan (both free tiers are non-commercial).
