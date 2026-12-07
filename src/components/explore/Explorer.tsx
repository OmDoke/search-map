"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { FILTERS } from "@/lib/labels";
import { matchesFilter } from "@/lib/filter";
import { selectPlace, setOnHome, useStore } from "@/lib/store";
import type { Filter, PlaceView } from "@/lib/types";
import { MapSkeleton } from "../map/MapSkeleton";
import type { Meta } from "../place/PlaceDetail";
import { PlaceDrawer } from "./PlaceDrawer";
import { PlaceRow } from "./PlaceRow";

const MapView = dynamic(() => import("../map/MapView"), { ssr: false, loading: () => <MapSkeleton /> });

export function Explorer({ places, meta }: { places: PlaceView[]; meta: Meta }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [hovered, setHovered] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const selected = useStore((s) => s.selected);

  useEffect(() => {
    setOnHome(true);
    const slug = new URLSearchParams(window.location.search).get("place");
    if (slug && places.some((p) => p.slug === slug)) selectPlace(slug);
    const ready = () => setMapReady(true);
    if (window.requestIdleCallback) window.requestIdleCallback(ready, { timeout: 1200 });
    else window.setTimeout(ready, 200);
    return () => setOnHome(false);
  }, [places]);

  const counts = useMemo(
    () => Object.fromEntries(FILTERS.map((f) => [f.id, places.filter((p) => matchesFilter(p, f.id)).length])),
    [places],
  );
  const shown = useMemo(() => places.filter((p) => matchesFilter(p, filter)), [places, filter]);
  const visible = useMemo(() => new Set(shown.map((p) => p.slug)), [shown]);
  const mapPlaces = useMemo(
    () => places.map((p, i) => ({ slug: p.slug, name: p.name, mr: p.mr, lat: p.lat, lng: p.lng, score: p.score, label: p.label, top: i < 6 })),
    [places],
  );
  const current = places.find((p) => p.slug === selected) ?? null;

  return (
    <section id="explore" aria-label="Explore places">
      <div className="sticky top-14 z-20 -mx-4 border-b border-hairline bg-canvas/95 px-4 py-3 backdrop-blur-sm sm:mx-0 sm:px-0">
        <div className="no-scrollbar flex gap-2 overflow-x-auto" role="toolbar" aria-label="Filter places">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[14px] font-medium transition-colors duration-150 ${
                filter === f.id ? "border-ink bg-ink text-white" : "border-hairline bg-surface hover:bg-sand"
              }`}
            >
              <span className="en-only">{f.label}</span>
              <span className="mr-only deva">{f.mr}</span>
              <span className={`tabular text-[12px] ${filter === f.id ? "text-white/70" : "text-muted"}`}>{counts[f.id]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-0 overflow-hidden rounded-card border border-hairline bg-surface shadow-soft lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="relative h-[55vh] max-h-[520px] min-h-[340px] lg:h-[640px] lg:max-h-none">
          {mapReady ? (
            <MapView
              places={mapPlaces}
              visible={visible}
              selected={selected}
              hovered={hovered}
              onSelect={selectPlace}
              onHover={setHovered}
            />
          ) : (
            <MapSkeleton />
          )}
        </div>
        <div className="relative -mt-6 rounded-t-[24px] border-t border-hairline bg-surface lg:mt-0 lg:rounded-none lg:border-l lg:border-t-0">
          <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-hairline lg:hidden" aria-hidden />
          <div className="flex items-baseline justify-between px-5 pb-2 pt-4">
            <h2 className="font-display text-[24px]">Ranked for this weekend</h2>
            <span className="tabular text-[12px] text-muted">{shown.length} places</span>
          </div>
          <ol className="max-h-[560px] overflow-y-auto px-2 pb-3 lg:max-h-[580px]" onMouseLeave={() => setHovered(null)}>
            {shown.length === 0 && <li className="px-3 py-10 text-center text-[14px] text-muted">No places match this filter.</li>}
            {shown.map((p, i) => (
              <PlaceRow
                key={p.slug}
                place={p}
                rank={i + 1}
                active={p.slug === selected || p.slug === hovered}
                onHover={setHovered}
              />
            ))}
          </ol>
        </div>
      </div>

      <PlaceDrawer place={current} meta={meta} onClose={() => selectPlace(null)} />
    </section>
  );
}
