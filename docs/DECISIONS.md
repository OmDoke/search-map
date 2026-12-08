# DECISIONS (lightweight ADR log)

Format: **ID — Title** · Date · Status · Decision · Why · Revisit when.
Add new entries at the bottom. Don't edit old ones; supersede them instead.

---

**D-001 — Single stack: Next.js App Router** · 2026-12-07 · Accepted
Decision: Next.js App Router + Route Handlers only. No React+Vite, no Express.
Why: SSR/ISR gives SEO place pages and fast first paint, and one deploy target. PRD V3 §13.1 found the old stack contradiction.

**D-002 — MapLibre GL + OpenFreeMap tiles** · 2026-12-07 · Accepted
Decision: MapLibre GL JS with OpenFreeMap (no key) and a custom muted Positron style. Not Leaflet, not Google/Mapbox.
Why: vector tiles let us restyle for the premium look, and it's free. MapLibre is ~220KB gzip, so it **must** be lazy loaded (`ssr:false`) after LCP.
Revisit when: OpenFreeMap terms change or traffic is high, then self-host Protomaps PMTiles.

**D-003 — Show Demand Index, not fake exact counts** · 2026-12-07 · Accepted
Decision: pins and cards show a 0–100 score + High/Medium/Low, always labelled "Estimated". Exact numbers only from first-party data.
Why: "Pune – 8,920" from estimates destroys trust (PRD §13.1). This supersedes the V2 "number badge" idea.

**D-004 — Weekend Score V3 without hard dependence on Trends** · 2026-12-07 · Accepted
Decision: multi-signal weighted score with renormalization when a signal is missing; show "Based on N signals".
Why: pytrends was archived in Apr 2025 and the official Trends API is alpha-only. Wikipedia pageviews + weather + holidays are free and stable.

**D-005 — No Redis in MVP** · 2026-12-07 · Accepted
Decision: rely on Vercel Edge CDN + Next ISR/Data Cache. Add Upstash only in Phase 4, for rate limiting community writes.
Why: 52 places and a 15-min freshness target are fully covered by ISR. One less service and bill. (Differs from PRD §16; the PRD listed Redis.)
Revisit when: dynamic per-user reads appear, or Postgres read load matters.

**D-006 — Ingestion on GitHub Actions cron** · 2026-12-07 · Accepted
Decision: `ingest/` TypeScript scripts run by GitHub Actions; they write to Supabase, then call the Next revalidate endpoint.
Why: free, supports hourly crons (Vercel Hobby doesn't), and keeps third-party calls off user requests.

**D-007 — Client-side search with MiniSearch** · 2026-12-07 · Accepted
Decision: MiniSearch (~7KB) over Fuse.js; the index ships as static JSON; no server roundtrip.
Why: smaller and faster with prefix + fuzzy support; 52 places means zero network delay matters more. Server pg_trgm search comes later.

**D-008 — No animation library in MVP** · 2026-12-07 · Accepted
Decision: CSS transitions + MapLibre `flyTo` + a tiny count-up hook. No framer-motion/Motion.
Why: ~30KB+ saved, and the allowed motions (slide, fade, count-up) don't need it.
Revisit when: we need gesture physics for the bottom sheet that CSS can't handle well.

**D-009 — Fonts: Instrument Serif + Geist + Mukta** · 2026-12-07 · Accepted
Decision: Instrument Serif (only weight 400, display), Geist (UI), Mukta (Devanagari subset), all via `next/font`.
Why: picked from the PRD's options. Instrument Serif is a single small file; Geist ships with Next; Mukta suits Marathi UI.

**D-010 — Tailwind v4 + own tiny UI primitives** · 2026-12-07 · Accepted
Decision: Tailwind v4 `@theme` tokens; hand-made Chip/Card/Drawer/Tooltip. No UI kit. `lucide-react` icons (tree-shaken).
Why: keeps the bundle small and the look custom (an off-the-shelf kit looks generic).

**D-011 — Free tiers are non-commercial** · 2026-12-07 · Accepted (watch)
Decision: stay on Vercel Hobby + Open-Meteo free during the non-commercial phases.
Revisit when: before any monetization (business dashboard / affiliate), move to Vercel Pro + Open-Meteo paid or self-host.

**D-012 — Scores live in a committed snapshot, not the database** · 2026-12-07 · Accepted (supersedes parts of D-005/D-006)
Decision: `ingest/` writes `src/data/snapshot.json` + `history.json`; the cron workflow commits them, which triggers a Vercel redeploy. Every page is static. Supabase only stores first-party writes (search events, reports, alerts).
Why: 52 places is ~21KB of data. Static pages are the fastest and cheapest option, with no DB read on any request. It also works with zero secrets: the site runs fully without Supabase.
Revisit when: we need fresher than ~3 h, or the place count grows past a few hundred.

**D-013 — Next.js 16 with Cache Components** · 2026-12-07 · Accepted
Decision: `cacheComponents` + `partialPrefetching` (scaffold defaults). Route segment config like `dynamicParams` / `revalidate` is not allowed; use `'use cache'` + `cacheLife` if runtime data is ever needed.
Note: an unknown `/place/x` renders the not-found UI but with HTTP 200 (the streamed shell is sent first).

**D-014 — JS budget is measured without the nomodule polyfill** · 2026-12-07 · Accepted
Decision: `scripts/budget.mjs` sums gzip of the `<script>` tags in the prerendered HTML, skipping `nomodule`. Current: home 148.7KB, place 147.7KB, weekend 143.4KB.
Why: React 19 + the Next 16 runtime are already ~125KB, so the 150KB budget leaves ~25KB for our code. The drawer detail and search engine are lazy-loaded to stay under it.

**D-015 — MapLibre worker served from /public** · 2026-12-07 · Accepted
Decision: `postinstall` copies `maplibre-gl-worker.mjs` to `public/` and `setWorkerUrl` points at it.
Why: under Turbopack, MapLibre can't locate its worker, so base tiles never render.

**D-016 — Weekend Score wiki signal = growth + popularity** · 2026-12-07 · Accepted
Decision: wiki signal = 0.6 × growth (last 7 days vs previous 7) + 0.4 × popularity percentile. Missing Wikimedia days are filled with 0.
Why: growth alone ranks tiny pages with noisy spikes above Lonavala.

**D-017 — Answers to the open questions** · 2026-12-07 · Accepted (change anytime)
- Alerts: email via Resend (sent by the ingest job), with one-click unsubscribe. Web push = Phase 5.
- Language: English UI by default; place names are bilingual with an EN / मराठी toggle (CSS-only, no flicker). Full Marathi UI copy = Phase 5.
- Working brand: "Weekend Map", domain TBD (`NEXT_PUBLIC_SITE_URL`).

**D-018 — Email OTP instead of phone OTP; host in Mumbai** · 2026-12-07 · Accepted
Decision: report login uses Supabase email one-time codes. `vercel.json` sets `regions: ["bom1"]` (Mumbai, the closest Vercel region to Pune); create Supabase and Upstash in `ap-south-1` Mumbai too.
Why: SMS needs a paid provider (Twilio/Vonage/MessageBird) plus Indian DLT registration; email OTP is free. Same-region function + DB keeps API calls fast.
Revisit when: spam via throwaway emails becomes a problem. Then add phone OTP (MSG91/Twilio) as a second step.

**D-019 — 166 places, English UI words, SEO guides** · 2026-12-07 · Accepted
Decision:
- Expand from 52 to 166 places: 47 forts, 38 temples (all 8 Ashtavinayak), 31 beaches, 12 cities, plus hill stations, waterfalls, lakes, caves and wildlife.
- Every Wikipedia title is checked against the Wikipedia API; coordinates come from Wikipedia/Wikidata (a few set by hand).
- UI labels are plain English ("Temples", not "Dev"; "Forts", not "Kille"), with Marathi shown in Devanagari via the toggle. Search still understands Roman Marathi.
- Each place has an `about` line, and the place page shows best time + distance from Pune/Mumbai/Nashik.
- Add `/guides/[type]-near-[city]` pages (forts near Pune, beaches near Mumbai, …) and JSON-LD (TouristAttraction, ItemList, BreadcrumbList, WebSite).
Why: the user asked for a complete list and clear English labels; guides match what people type into Google, and structured data helps Google understand each place.
Places with no Wikipedia page borrow the growth trend of the nearest place, at a low popularity percentile (0.15), so they don't jump to the top on weather alone.

**D-020 — Free demand signals while the Trends alpha is pending** · 2026-12-08 · Accepted
Decision:
- The Wikipedia signal sums English, Marathi and Hindi page views. Titles come from Wikipedia language links (mr: 144 places, hi: 115).
- Google Trends comes from SerpApi's free plan (250 searches/month): Maharashtra (IN-MH), last 30 days, run weekly on Thursday. Lonavala is in every request as an anchor so levels are comparable across batches. The result is cached in `trends.json` and treated as unavailable after 10 days.
- The Trends step is skipped entirely without `SERPAPI_KEY`.
Why: the official Google Trends API is invite-only (applied 2026-12-08). pytrends is archived and blocked. Local-language Wikipedia captures Marathi/Hindi readers we were missing.
Revisit when: the Trends alpha is approved — swap SerpApi for the official API in `ingest/trends.ts`.
Not chosen: pytrends and free scrapers (unreliable, may break Google's terms), GDELT/news mentions (weak travel signal). YouTube Data API and Search Console stay as later options.

---
### Open questions
- Q3: Final domain + brand name.
