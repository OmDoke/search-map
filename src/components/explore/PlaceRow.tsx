"use client";

import { CATEGORY_LABEL } from "@/lib/labels";
import type { PlaceView } from "@/lib/types";
import { Distance } from "../place/Distance";
import { PlaceLink } from "../place/PlaceLink";
import { PlaceName } from "../ui/PlaceName";
import { ScoreRing } from "../ui/ScoreRing";
import { Trend } from "../ui/Trend";

export function PlaceRow({
  place: p,
  rank,
  active,
  onHover,
}: {
  place: PlaceView;
  rank: number;
  active: boolean;
  onHover: (slug: string | null) => void;
}) {
  return (
    <li onMouseEnter={() => onHover(p.slug)}>
      <PlaceLink
        slug={p.slug}
        className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-colors duration-150 ${active ? "bg-sand" : "hover:bg-sand/60"}`}
      >
        <span className="tabular w-5 text-right text-[12px] text-muted">{rank}</span>
        <ScoreRing score={p.score} label={p.label} size={40} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium">
            <PlaceName name={p.name} mr={p.mr} />
          </span>
          <span className="flex items-center gap-2 text-[12px] text-muted">
            {CATEGORY_LABEL[p.category]} · <Distance lat={p.lat} lng={p.lng} />
          </span>
        </span>
        <Trend growth={p.weekGrowth} />
      </PlaceLink>
    </li>
  );
}
