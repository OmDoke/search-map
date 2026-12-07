# search-map

Live weekend-demand map for Maharashtra: predicts weekend travel from Mon–Fri signals. 166 forts, beaches, temples, hill stations, waterfalls, heritage sites and cities, each with an estimated Weekend Score, weather and a 1-day plan.

## Run locally

```
pnpm install      # also copies the MapLibre worker into public/
pnpm ingest       # optional: refresh src/data/snapshot.json from Wikimedia + Open-Meteo
pnpm dev
```

Works with no environment variables. To switch on search logging, community reports, alerts and rate limiting, copy `.env.example` to `.env.local` and fill it in (see `docs/PHASES.md` → "To go live").

## Docs

- `CLAUDE.md`: rules for working in this repo
- `docs/PHASES.md`: build phases and status
- `docs/ARCHITECTURE.md`: data flow, folders, score formula
- `docs/DESIGN.md`: design tokens and page sections
- `docs/DECISIONS.md`: decision log
- `docs/Maharashtra-Search-Map-PRD-V3.docx`: product requirements
