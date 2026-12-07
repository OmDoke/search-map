# DESIGN — "Editorial Bento"

Premium, calm, warm. Think a Linear-style type system, Airbnb-style map + list, and an Apple Maps muted basemap,
with Maharashtra saffron/forest identity. **Not:** blue SaaS, glassmorphism, gaming neon, heavy parallax.

## 1. Tokens (`globals.css` → Tailwind `@theme`)
| Token | Value | Use |
|---|---|---|
| canvas | `#FAF8F4` | page background (warm ivory) |
| surface | `#FFFFFF` | cards, drawer |
| sand | `#F1EBDD` | secondary surface, chips |
| ink | `#14110F` | text, pins, boundary line |
| muted | `#6F6A62` | secondary text |
| hairline | `#E7E2D9` | 1px borders |
| forest | `#0F4D3A` | primary buttons, links, "low/calm" |
| saffron | `#E8761E` | hot demand, high score, focus ring |
| success / warning / danger | `#1F8A5B` / `#D9A406` / `#C2410C` | states, delayed banner |

No blue anywhere. Check WCAG AA: saffron on ivory fails for small text, so use it for fills and dots and use ink for text.

- Radius: card 20px, drawer 24px, chip 999px, input 12px
- Shadow: `0 1px 2px rgb(20 17 15 / .04), 0 8px 24px rgb(20 17 15 / .06)`, one level only
- Spacing: 4px base. Section gap 48px desktop, 32px mobile. Max content width 1280px.
- Type: Display **Instrument Serif** 48–64px hero / 32px section titles · UI **Geist** 15–16px body,
  13px meta · **Mukta** for Devanagari · numbers `tabular-nums` · line-height 1.5 body, 1.1 display
- Motion: 150–250ms `cubic-bezier(.2,.8,.2,1)`. Allowed: drawer slide, number count-up, map flyTo, hover lift 2px. That's all.

## 2. Page sections (why each one helps people stay)
| # | Section | What's in it | Why it works |
|---|---|---|---|
| 1 | **Top bar** (sticky, 56px) | logo, search pill "Search Lonavala, kille, beach… ⌘K", city select, EN/मराठी | search is the #1 action; always reachable |
| 2 | **Weekend hero strip** | serif "This weekend in Maharashtra", "Sat 12 – Sun 13 Dec", "Updated 12:15 · next 12:30", Estimated chip | tells you in 2 seconds what the site is and that it's live |
| 3 | **Filter chips** | All · Forts · Beaches · Temples · Hill stations · Treks · Waterfalls & lakes · Heritage · Wildlife · Cities (+ count); Marathi labels via the toggle | one-tap browsing, no typing |
| 4 | **Map + list split** | desktop: map 60% left, ranked list 40% right, hover syncs both. Mobile: map 55vh plus a draggable bottom sheet list | the proven Airbnb pattern; map = wow, list = decision |
| 5 | **Bento grid** | Hottest place (2×2, big score ring) · Top 5 near you · Weekend weather · Long-weekend alert · Community pulse (P4) | scannable, premium look, many reasons to scroll |
| 6 | **Top 10 Maharashtra** | rank, name, category icon, score ring, ▲▼ vs last week, distance from the selected city | leaderboards are sticky and shareable |
| 7 | **Place drawer** | name (en + mr), score ring + label, "Why trending" (signal breakdown bars), 7-day sparkline, 3-day weather, best time to leave, actions: Plan · Travel · Stay · **Share on WhatsApp** | the payoff: insight → action |
| 8 | **How the score works** | 3-step explainer, source chips, Accuracy card (Beta) | trust drives return visits |
| 9 | **Footer** | attributions (Open-Meteo, © OSM, Wikimedia), privacy, about | legal + trust |

Place page `/place/[slug]` reuses the drawer content as a full page (for SEO and WhatsApp share targets).

## 3. Key components
- **Pin**: ink pill with a white label `Lonavala · 84`. Hot (≥75) gets a saffron dot plus a soft pulse (off with reduced motion). Show labels only at zoom ≥ 8 or for the top 10, otherwise a dot. The selected pin is bigger and has a saffron ring.
- **ScoreRing**: SVG circle, stroke saffron (high) / warning (medium) / muted (low), number in the middle in tabular-nums.
- **Drawer**: `<dialog>`-based. Desktop 420px right panel; mobile bottom sheet with snap points 40% / 90%, Esc / swipe to close, focus trapped. URL `?place=slug`.
- **CommandSearch**: modal at 640px, recent searches, "Popular this weekend" when empty, ↑↓ Enter, matched text highlighted, Devanagari input works. No results: "Try nearby: …".
- **Chip**, **Card**, **Skeleton** (shimmer-free pulse), **Banner** (yellow "Data is a little late"), **Tooltip** (Estimated explanation).

## 4. States (every data section)
Loading = skeleton with the same shape (no spinners) · Empty = "Today's data is on its way" + illustration-free icon ·
Error = keep the last data + yellow banner · Offline = last seen data + "Offline" chip.

## 5. Map style
Start from OpenFreeMap **Positron** and recolor: land `#F3EEE4`, water `#DCE6E3` (muted green-grey, not blue),
roads `#E2DCD0`, hide POI labels, keep few place labels. Maharashtra boundary: 1.5px ink line at 60% opacity, with outside areas
dimmed 30%. Bounds locked to Maharashtra plus padding. Default view: whole state; on city select, flyTo the city at zoom 9.

## 6. Mobile first
Design at 360px first. Touch targets ≥ 44px. The bottom sheet is the main interaction. Search pill in the top bar.
No hover-only information; everything is also available on tap.

## 7. Accessibility
Keyboard: `/` and ⌘K for search, Tab through pins and the list (the list is the accessible twin of the map), Esc closes the drawer.
Score is never shown by color alone: always number + label. `lang="mr"` on Marathi text.
