import { CalendarDays, Users } from "lucide-react";
import { CROWD_TEXT, LABEL_TEXT } from "@/lib/labels";
import { formatDay } from "@/lib/dates";
import { SIGNAL_NAMES } from "@/lib/score";
import type { PlaceView, Snapshot } from "@/lib/types";
import { PlaceLink } from "../place/PlaceLink";
import { PlaceName } from "../ui/PlaceName";
import { ScoreRing } from "../ui/ScoreRing";
import { Trend } from "../ui/Trend";
import { WeatherIcon } from "../ui/WeatherIcon";
import { NearYou } from "./NearYou";

const card = "rounded-card border border-hairline p-5 shadow-soft";
const plain = `${card} bg-surface`;

export function Bento({ places, snapshot }: { places: PlaceView[]; snapshot: Snapshot }) {
  const hottest = places[0];
  const why = [...hottest.breakdown].sort((a, b) => b.value * b.weight - a.value * a.weight)[0];
  const weatherPicks = places.filter((p) => p.category !== "city" && p.weather.length).slice(0, 4);
  const pulse = places.filter((p) => p.community).slice(0, 4);
  const near = places.map(({ slug, name, mr, lat, lng, score, label, category }) => ({ slug, name, mr, lat, lng, score, label, category }));

  return (
    <section aria-label="This weekend at a glance" className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <PlaceLink
        slug={hottest.slug}
        className={`${card} group flex flex-col justify-between bg-forest text-white transition-transform duration-200 hover:-translate-y-0.5 md:row-span-2 lg:col-span-2`}
      >
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white/70">Hottest this weekend</p>
          <h3 className="mt-2 font-display text-[48px] leading-none">
            <PlaceName name={hottest.name} mr={hottest.mr} />
          </h3>
          <p className="mt-2 text-white/80">
            {LABEL_TEXT[hottest.label]}
            {why ? ` · strongest signal: ${SIGNAL_NAMES[why.key].toLowerCase()}` : ""}
          </p>
        </div>
        <div className="mt-8 flex items-end justify-between">
          <span className="rounded-full bg-white p-2">
            <ScoreRing score={hottest.score} label={hottest.label} size={112} />
          </span>
          <span className="text-[14px] font-medium underline-offset-4 group-hover:underline">See plan →</span>
        </div>
      </PlaceLink>

      <div className={`${plain} lg:col-span-2`}>
        <NearYou places={near} />
      </div>

      <div className={plain}>
        <h3 className="font-display text-[24px] leading-tight">Weekend weather</h3>
        <ul className="mt-3 space-y-2.5">
          {weatherPicks.map((p) => (
            <li key={p.slug} className="flex items-center gap-3 text-[14px]">
              <WeatherIcon code={p.weather[0].code} />
              <span className="min-w-0 flex-1 truncate">
                <PlaceName name={p.name} mr={p.mr} />
              </span>
              <span className="tabular text-muted">
                {p.weather[0].tmax}° · {p.weather[0].rain}%
              </span>
            </li>
          ))}
          {weatherPicks.length === 0 && <li className="text-[14px] text-muted">Forecast isn&apos;t out yet.</li>}
        </ul>
        <p className="mt-3 text-[11px] text-muted">Saturday forecast · rain chance</p>
      </div>

      <div className={`${card} bg-sand`}>
        <CalendarDays size={20} className="text-forest" aria-hidden />
        {snapshot.longWeekend ? (
          <>
            <h3 className="mt-2 font-display text-[24px] leading-tight">It&apos;s a long weekend</h3>
            <p className="text-[14px] text-muted">
              {snapshot.longWeekend.name}. Expect crowds everywhere — leave early.
            </p>
          </>
        ) : snapshot.nextLongWeekend ? (
          <>
            <h3 className="mt-2 font-display text-[24px] leading-tight">Next long weekend</h3>
            <p className="text-[14px] text-muted">
              {snapshot.nextLongWeekend.name}, {formatDay(snapshot.nextLongWeekend.date)}. Book stays early.
            </p>
          </>
        ) : (
          <h3 className="mt-2 font-display text-[24px] leading-tight">No long weekend soon</h3>
        )}
      </div>

      <div className={`${plain} md:col-span-2 lg:col-span-4`}>
        <div className="flex items-center gap-2">
          <Users size={18} className="text-forest" aria-hidden />
          <h3 className="font-display text-[24px] leading-tight">Community pulse</h3>
          <span className="ml-auto rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-muted">Live from visitors</span>
        </div>
        {pulse.length ? (
          <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {pulse.map((p) => (
              <li key={p.slug} className="rounded-xl bg-canvas px-3 py-2 text-[14px]">
                <strong>
                  <PlaceName name={p.name} mr={p.mr} />
                </strong>
                <span className="block text-[13px] text-muted">
                  {p.community!.count} reports · {CROWD_TEXT[p.community!.crowd]}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[14px] text-muted">
            No reports yet today. At a place right now? Open it and tap <em>I&apos;m here — report</em> to become a Local Guide.
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-[13px] text-muted">
          {places.slice(1, 4).map((p) => (
            <span key={p.slug} className="inline-flex items-center gap-2">
              <PlaceName name={p.name} mr={p.mr} /> <Trend growth={p.weekGrowth} />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
