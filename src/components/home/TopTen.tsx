import { CATEGORY_LABEL } from "@/lib/labels";
import type { PlaceView } from "@/lib/types";
import { Distance } from "../place/Distance";
import { PlaceLink } from "../place/PlaceLink";
import { PlaceName } from "../ui/PlaceName";
import { ScoreRing } from "../ui/ScoreRing";
import { Trend } from "../ui/Trend";

export function TopTen({ places, title = "Maharashtra Top 10" }: { places: PlaceView[]; title?: string }) {
  return (
    <section aria-labelledby="top10">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 id="top10" className="font-display text-[36px] leading-none">
          {title}
        </h2>
        <span className="text-[13px] text-muted">by Weekend Score</span>
      </div>
      <ol className="grid grid-cols-[minmax(0,1fr)] gap-x-6 rounded-card border border-hairline bg-surface p-2 shadow-soft md:grid-cols-[repeat(2,minmax(0,1fr))]">
        {places.slice(0, 10).map((p, i) => (
          <li key={p.slug} className="border-b border-hairline last:border-0 md:[&:nth-last-child(2)]:border-0">
            <PlaceLink slug={p.slug} className="flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors duration-150 hover:bg-sand/60">
              <span className="tabular w-7 font-display text-[28px] leading-none text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-medium">
                  <PlaceName name={p.name} mr={p.mr} />
                </span>
                <span className="text-[12px] text-muted">
                  {CATEGORY_LABEL[p.category]} · <Distance lat={p.lat} lng={p.lng} />
                </span>
              </span>
              <Trend growth={p.weekGrowth} />
              <ScoreRing score={p.score} label={p.label} size={44} />
            </PlaceLink>
          </li>
        ))}
      </ol>
    </section>
  );
}
