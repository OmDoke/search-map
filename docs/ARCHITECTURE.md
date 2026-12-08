# ARCHITECTURE

## 1. Flow
```
 Free sources                 GitHub Actions cron (every 3 h)          Repo                         Vercel
 ─────────────                ──────────────────────────────          ────                         ──────
 Wikimedia pageviews ─┐
 Open-Meteo weather  ─┼──►  ingest/run.ts  ── score ──►  src/data/snapshot.json  ── git push ──►  static rebuild
 holidays.json       ─┤       (src/lib/score.ts)          src/data/history.json                  (all pages ○ static)
 Supabase (own clicks,┘                                                                               │
  community reports) ◄──────────── POST /api/events · /api/report · /api/alerts ◄──── browser ◄───────┘
```
One repo, one framework, no separate backend. The site works with **zero secrets**; Supabase/Upstash/Resend
switch features on when their env vars exist (see `.env.example`). See DECISIONS D-012.

## 2. Rendering & caching
| What | How |
|---|---|
| `/`, `/weekend`, `/how-it-works`, `/privacy` | Static (Server Components), data imported from `snapshot.json` |
| `/place/[slug]` ×166 + OG images, `/guides`, `/guides/[slug]` | `generateStaticParams`, static |
| `/api/places` | Static JSON, `s-maxage=900, stale-while-revalidate=3600` |
| `/api/events`, `/api/report`, `/api/alerts`, `/api/account` | Dynamic, rate-limited |
| Map (MapLibre ~300KB gz + worker) | `next/dynamic({ssr:false})` after `requestIdleCallback` |
| Search engine (MiniSearch) | Dynamic import when the search opens or is hovered |
| Drawer detail | Dynamic import on first open |

Next 16 uses **Cache Components** (D-013): no `revalidate`/`dynamicParams` exports. If runtime data is ever needed,
use a `'use cache'` helper with `cacheLife`.

## 3. Folder structure
```
src/
  app/                 layout, page, place/[slug] (+opengraph-image), weekend, how-it-works, privacy,
                       api/{places,events,report,alerts,account}, sitemap, robots, manifest, icon.svg
  components/
    layout/            TopBar, TopBarControls (city + language), Freshness (late/offline), Footer
    home/              HeroStrip, Bento, NearYou, TopTen, HowItWorks (+AccuracyCard)
    explore/           Explorer (chips + map + list), PlaceRow, PlaceDrawer
    map/               MapView (client, lazy), MapSkeleton
    place/             PlaceDetail (shared drawer/page), DayPlan, TravelLinks, AlertForm, ReportSheet, PlaceLink, Distance
    search/            CommandSearch (⌘K or /)
    ui/                ScoreRing, Sparkline, Trend, Estimated, PlaceName, WeatherIcon
  lib/
    score.ts  search.ts  filter.ts  dates.ts  geo.ts  weather.ts  plan.ts  labels.ts   pure + tested
    data.ts            joins places.json + snapshot.json → PlaceView[]
    store.ts           tiny client store (city, selected place, search open)
    server.ts          Supabase admin client, auth from bearer token, rate limit (Upstash or in-memory)
    supabase-browser.ts  lazy client for email OTP
  data/                places.json (166), holidays.json, snapshot.json, history.json
ingest/                run.ts, sources.ts (Wikimedia, Open-Meteo), supabase.ts (own, community, alerts)
supabase/schema.sql    search_events, community_reports, alerts (RLS on, service-role only)
scripts/               budget.mjs (JS budget), copy-maplibre-worker.mjs (postinstall)
public/                maharashtra.geojson (OSM, simplified), maplibre-gl-worker.mjs (generated)
```

## 4. Data
- `places.json`: slug, name, mr, category (city|tourist|fort|religious), tags (beach, trek, hill…), district, lat, lng, wiki title (canonical, may be empty), aliases, about (one-line description).
- `snapshot.json`: per place score, label, signalsUsed, breakdown, 7-day trend, weekGrowth, weekend weather, weatherFit, community; plus weekend dates, sources on/off, long weekend, accuracy.
- `history.json`: daily scores for 60 days (for the accuracy card).
- Postgres (optional): `search_events` (anonymous), `community_reports` (user_id, kind, value, flagged), `alerts` (email, threshold, unsubscribe token).

## 5. Weekend Score (`src/lib/score.ts`)
```
signal (0..1)   weight   source
wiki            0.25     en+mr+hi Wikipedia views summed; 0.6·growth(last 7d vs prev 7d) + 0.4·popularity percentile
own             0.25     click growth from search_events (needs ≥ 50 clicks / 14 days)
trends          0.20     Google Trends IN-MH via SerpApi, weekly (Thu), cached in src/data/trends.json; same formula as wiki
weather         0.10     1 − 0.6·rain − heat(>35°) − extra rain penalty for beaches
holiday         0.10     1 long weekend · 0.6 holiday on Sat/Sun · 0.3 normal
community       0.10     crowd mode in last 24 h, only with ≥ 5 reports

score = round(100 · Σ wᵢsᵢ / Σ wᵢ over available signals) → ≥75 high · 50–74 medium · <50 low
growth(r) = clamp((r − 0.8) / 1.2, 0, 1)
```
Accuracy (Beta): for the last full weekend, Friday's score ≥ 50 is a hit if weekend Wikipedia views ≥ the previous weekend's.

## 6. Ingestion
`.github/workflows/ingest.yml`: cron `15 */3 * * *` → `pnpm ingest` → commit snapshot → Vercel redeploys.
Wikimedia: one request per place per language (en, mr, hi), 350 ms apart, retry with backoff on 429, descriptive User-Agent.
Marathi/Hindi titles come from `node scripts/wiki-langlinks.mjs` (re-run after adding places).
Google Trends: only if `SERPAPI_KEY` is set. 5 terms per request (Lonavala as the fixed anchor + 4 places) → ~42 requests per weekly run, ~180/month, inside the free 250/month.
Open-Meteo: a single batched multi-coordinate call. If weather fails, the last snapshot's weather for the same weekend is reused.
Alerts: if `RESEND_API_KEY` is set, emails anyone whose place crossed their threshold (max once / 3 days).

## 7. Search
Client-side MiniSearch over names, Marathi names, aliases and district (fuzzy 0.25, prefix). Normalize: lowercase, strip accents,
w→v, ee→i, oo→u, collapse repeated letters. Intent parser: `kille|beach|dev|trek|city` + `<city> javal|near`.
Rank = 0.40 text + 0.25 score + 0.15 distance (0.45 for "near" queries) + 0.10 category + 0.10 weather fit; exact name/alias +10.

## 8. Security & privacy
Rate limit on all write routes · email OTP login only to report · 1 report / user / place / 3 h, >20/day auto-flagged ·
no IP stored · service-role key server-only · RLS on all tables · `/privacy` + delete-my-data (`DELETE /api/account`) ·
alert emails carry an unsubscribe link.
