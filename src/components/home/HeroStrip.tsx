import { formatDay, formatTime } from "@/lib/dates";
import type { Snapshot } from "@/lib/types";
import { Freshness } from "../layout/Freshness";
import { Estimated } from "../ui/Estimated";

export function HeroStrip({ snapshot: s, count }: { snapshot: Snapshot; count: number }) {
  return (
    <section className="pb-4 pt-8 sm:pt-12">
      <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-forest">
        {formatDay(s.weekend.sat)} – {formatDay(s.weekend.sun)}
        {s.longWeekend && <span className="ml-2 rounded-full bg-saffron px-2 py-0.5 text-white">Long weekend</span>}
      </p>
      <h1 className="mt-2 max-w-3xl font-display text-[44px] leading-[1.02] sm:text-[64px]">
        Where Maharashtra is heading <em className="text-forest">this weekend</em>
      </h1>
      <p className="mt-3 max-w-2xl text-[16px] text-muted">
        We read Monday-to-Friday signals for {count} forts, beaches, temples, hill stations and cities, and predict where Saturday
        gets busy.
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-success" aria-hidden />
          Updated {formatTime(s.generatedAt)} · next {formatTime(s.nextUpdateAt)}
        </span>
        <Estimated />
      </div>
      <Freshness generatedAt={s.generatedAt} />
    </section>
  );
}
