# CLAUDE.md — Maharashtra Search Map

Weekend-demand map for Maharashtra. We predict where people will go on Sat–Sun from
Mon–Fri signals and show it on a fast, premium-looking map. Users should *want* to stay on it.

Source of truth for product: `docs/Maharashtra-Search-Map-PRD-V3.docx` (Marathi-Roman + English).
These md files are the working version of that PRD. If they disagree, ask the user. Don't guess.

| File | Read it when |
|---|---|
| [docs/PHASES.md](docs/PHASES.md) | Starting any task. Find the current phase. Do only that phase's scope. |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Touching data, routes, folders, caching, ingestion |
| [docs/DESIGN.md](docs/DESIGN.md) | Building any UI: tokens, sections, components, states |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Before changing stack/approach. Add a new entry when you make a decision. |

## Stack (fixed, see DECISIONS)
Next.js 16 (App Router, **Cache Components**, see AGENTS.md: read `node_modules/next/dist/docs/` before using a Next API) ·
TypeScript strict · Tailwind CSS v4 · MapLibre GL JS · OpenFreeMap vector tiles (muted style) · MiniSearch (client search) ·
scores in `src/data/snapshot.json` written by GitHub Actions cron (D-012) · Supabase only for user writes · Vercel · pnpm.

**Not allowed:** Express, Vite, Leaflet, Redux/Zustand (until truly needed), UI kits (MUI/Chakra/AntD),
CSS-in-JS, moment/lodash, icon fonts, client-side calls to third-party APIs, pytrends as a hard dependency.

## Performance rules (hard budget, CI fails on breach)
- LCP < 2.0s on 4G mid-range Android · INP < 200ms · CLS < 0.1
- First-load JS < 150KB gzip **excluding** the map chunk. The map loads via `next/dynamic({ ssr:false })` after first paint, with a skeleton.
- Server Components by default. `"use client"` only for: map, drawer, search, chips, toggles.
- `places.json` < 30KB gzip. Drawer detail is fetched on demand.
- Fonts via `next/font` (self-hosted, subset). Images via `next/image`. SVG icons inline (lucide-react, tree-shaken).
- Animations: CSS transitions 150–250ms ease-out, and respect `prefers-reduced-motion`. No animation library in MVP.
- Before adding any dependency: check its gzip size (bundlephobia). If it's > 10KB, write a DECISIONS entry first.

## Product rules (trust first)
- Never show a fake exact number. Show **Demand Index 0–100 + High/Medium/Low**, and always label it "Estimated".
  Exact counts only come from our own first-party data.
- Every number has a source chip (Wikipedia / Weather / Holiday / Own / Community) and a "Last updated" time.
- Weekend Score must work with any signal missing: renormalize the weights and show "Based on N signals".
- Show attribution: "Weather data by Open-Meteo.com" (CC BY 4.0), © OpenStreetMap contributors, Wikimedia.
- Third-party APIs are called **only** from the ingestion worker, never from the browser or a user request.
- Languages: UI copy is plain English (Forts, Temples, Low crowd — never Roman Marathi like "Kille", "Dev", "Gardi");
  Marathi appears in Devanagari via the EN/मराठी toggle. Search still accepts Roman Marathi and aliases like `kille`, `lonavle`, `लोणावळा`.
- Every place needs an `about` line (own words, factual, no copying from Wikipedia) and a canonical `wiki` title (or "" if none).
- SEO: every page has a unique title/description; place pages emit `TouristAttraction` JSON-LD + breadcrumbs; guides emit `ItemList`.
- Privacy (DPDP Act 2023): no location or phone stored without consent. Search events are anonymous.

## UI sections (home page, top → bottom). Details in DESIGN.md
1. **Top bar**: logo · Command search (⌘K or `/`) · desktop nav links (Map · Guides · This weekend) · city selector · language toggle.
   Navigation: no hamburger menu (only 3 destinations). Mobile uses a bottom tab bar (Map · Guides · Weekend · Search);
   detail pages (place, guide) get a "← Back" button that returns to the previous in-app page, or to the parent page when opened from outside.
2. **Weekend hero strip**: serif headline "This weekend in Maharashtra" · Sat–Sun dates · Last updated · Estimated chip
3. **Filter chips** (English in the UI, Marathi via the toggle): All · Forts · Beaches · Temples · Hill stations · Treks · Waterfalls & lakes · Heritage · Wildlife · Cities (sticky under the top bar)
4. **Map + list split** (Airbnb pattern): desktop map 60% / ranked list 40%; mobile map with a bottom sheet list
5. **Bento grid**: Top 5 near you · Hottest place (big score ring) · Weather this weekend · Long-weekend alert · Community pulse (Phase 4)
6. **Maharashtra Top 10**: ranked rows with score ring, trend arrow, category, distance
7. **Place detail drawer** (right panel on desktop, bottom sheet on mobile): score ring, label, 7-day sparkline, why it's trending, 3-day weather, actions (Plan · Travel · Stay · Share on WhatsApp)
8. **Plan by city**: links to popular `/guides/*` pages (forts near Pune, beaches near Mumbai…)
9. **How the score works / trust footer**: signals explained, sources, attribution, Accuracy card (Beta)

Every data section needs 4 states: **loading skeleton, empty, error ("data is a little late"), offline.**

## Conventions
- Folders: see ARCHITECTURE.md. Components in `src/components/<area>/`, pure logic in `src/lib/` (no React).
- Score and search logic are pure functions with unit tests (Vitest).
- Colors and spacing come only from design tokens (`@theme` in `globals.css`). No raw hex in components.
- Commits are small, one concern each, imperative mood. Commit only when the user asks.

## Commands
```
pnpm dev          # local
pnpm build        # must pass before you say "done"
pnpm lint && pnpm typecheck && pnpm test
node scripts/budget.mjs   # after build: first-load JS per page (limit 150KB gzip)
pnpm ingest       # fetch Wikimedia + Open-Meteo, rewrite src/data/snapshot.json
pnpm analyze      # bundle check (@next/bundle-analyzer, webpack build)
```

## Gotchas
- Tailwind: never put two `bg-*` classes on one element (e.g. a base `bg-surface` plus `bg-forest`). The stylesheet order wins, not class order.
- Grids holding truncated text need `grid-cols-[minmax(0,1fr)]`, or mobile overflows.
- Don't import `@/lib/search` from eagerly loaded components; it pulls MiniSearch into first-load JS. Use `@/lib/filter`.
- Never call `new Date()` (current time) in Server Components; dates come from the snapshot.
