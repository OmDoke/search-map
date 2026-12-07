"use client";

import { CITIES, haversineKm } from "@/lib/geo";
import { useStore } from "@/lib/store";
import type { Label } from "@/lib/types";
import { Distance } from "../place/Distance";
import { PlaceLink } from "../place/PlaceLink";
import { PlaceName } from "../ui/PlaceName";
import { ScoreRing } from "../ui/ScoreRing";

type Item = { slug: string; name: string; mr: string; lat: number; lng: number; score: number; label: Label; category: string };

export function NearYou({ places }: { places: Item[] }) {
  const city = useStore((s) => s.city);
  const origin = CITIES[city];
  const top = places
    .map((p) => ({ p, d: haversineKm(origin, p) }))
    .filter((x) => x.d > 8 && x.d < 180 && x.p.category !== "city")
    .sort((a, b) => b.p.score - a.p.score)
    .slice(0, 5);

  return (
    <div>
      <h3 className="font-display text-[24px] leading-tight">Top 5 near {origin.name}</h3>
      <p className="text-[13px] text-muted">Within ~3 hours, ranked by score</p>
      <ol className="mt-3 space-y-1">
        {top.map(({ p }, i) => (
          <li key={p.slug}>
            <PlaceLink slug={p.slug} className="flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-sand/60">
              <span className="tabular w-4 text-[12px] text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-[15px] font-medium">
                <PlaceName name={p.name} mr={p.mr} />
              </span>
              <Distance lat={p.lat} lng={p.lng} />
              <ScoreRing score={p.score} label={p.label} size={32} />
            </PlaceLink>
          </li>
        ))}
        {top.length === 0 && <li className="text-[14px] text-muted">No getaways tracked near {origin.name} yet.</li>}
      </ol>
    </div>
  );
}
