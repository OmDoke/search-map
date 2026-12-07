import { bestTime, CATEGORY_LABEL, CROWD_TEXT, LABEL_TEXT } from "@/lib/labels";
import { formatDay, formatTime } from "@/lib/dates";
import { SIGNAL_NAMES } from "@/lib/score";
import type { PlaceView } from "@/lib/types";
import { WEATHER_LABEL, weatherKind } from "@/lib/weather";
import { Estimated } from "../ui/Estimated";
import { PlaceName } from "../ui/PlaceName";
import { ScoreRing } from "../ui/ScoreRing";
import { Sparkline } from "../ui/Sparkline";
import { Trend } from "../ui/Trend";
import { WeatherIcon } from "../ui/WeatherIcon";
import { AlertForm } from "./AlertForm";
import { DayPlan } from "./DayPlan";
import { Distance } from "./Distance";
import { ReportSheet } from "./ReportSheet";
import { TravelLinks } from "./TravelLinks";

export type Meta = { generatedAt: string; nextUpdateAt: string };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-hairline py-5">
      <h3 className="mb-3 text-[13px] font-semibold uppercase tracking-wide text-muted">{title}</h3>
      {children}
    </section>
  );
}

export function PlaceDetail({ place: p, meta, headingLevel = 2 }: { place: PlaceView; meta: Meta; headingLevel?: 1 | 2 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  const sorted = [...p.breakdown].sort((a, b) => b.value * b.weight - a.value * a.weight);
  return (
    <div>
      <p className="text-[13px] text-muted">
        {CATEGORY_LABEL[p.category]} · {p.district} · <Distance lat={p.lat} lng={p.lng} long />
      </p>
      <H className="mt-1 font-display text-[40px] leading-[1.05]">
        <PlaceName name={p.name} mr={p.mr} sub />
      </H>
      <p className="mt-2 text-[15px] leading-relaxed text-ink/80">{p.about}</p>
      <p className="mt-1 text-[13px] text-muted">
        <span className="font-medium text-ink">Best time:</span> {bestTime(p.category, p.tags)}
      </p>

      <div className="mt-5 flex items-center gap-4">
        <ScoreRing score={p.score} label={p.label} size={88} />
        <div className="space-y-1.5">
          <p className="text-[17px] font-semibold">{LABEL_TEXT[p.label]} this weekend</p>
          <div className="flex flex-wrap items-center gap-2">
            <Estimated />
            <span className="text-[12px] text-muted">Based on {p.signalsUsed} signals</span>
          </div>
          <p className="text-[12px] text-muted">
            Updated {formatTime(meta.generatedAt)} · next {formatTime(meta.nextUpdateAt)}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <TravelLinks name={p.name} lat={p.lat} lng={p.lng} slug={p.slug} score={p.score} />
      </div>

      <Section title="Why this score">
        <ul className="space-y-2.5">
          {sorted.map((b) => (
            <li key={b.key} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1">
              <span className="text-[14px]">{SIGNAL_NAMES[b.key]}</span>
              <span className="tabular text-[12px] text-muted">{Math.round(b.weight * 100)}% weight</span>
              <span className="col-span-2 h-1.5 overflow-hidden rounded-full bg-sand">
                <span className="block h-full rounded-full bg-forest" style={{ width: `${Math.round(b.value * 100)}%` }} />
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Interest, last 7 days">
        <div className="flex items-end justify-between gap-4">
          <Sparkline values={p.trend} width={200} height={48} />
          <div className="text-right">
            <Trend growth={p.weekGrowth} />
            <p className="text-[12px] text-muted">vs previous week</p>
          </div>
        </div>
        <p className="mt-2 text-[12px] text-muted">Source: Wikipedia page views</p>
      </Section>

      <Section title="Weekend weather">
        {p.weather.length ? (
          <div className="grid grid-cols-2 gap-2">
            {p.weather.map((w) => (
              <div key={w.date} className="flex items-center gap-3 rounded-2xl bg-sand/60 p-3">
                <WeatherIcon code={w.code} size={24} />
                <div>
                  <p className="text-[13px] font-semibold">{formatDay(w.date)}</p>
                  <p className="tabular text-[12px] text-muted">
                    {WEATHER_LABEL[weatherKind(w.code)]} · {w.tmax}° · {w.rain}% rain
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] text-muted">The forecast for this weekend isn&apos;t out yet.</p>
        )}
      </Section>

      <Section title="1-day plan">
        <DayPlan place={p} />
      </Section>

      <Section title="On the ground">
        {p.community ? (
          <p className="mb-3 text-[14px]">
            <strong>{p.community.count} people</strong> said today: {CROWD_TEXT[p.community.crowd]}
          </p>
        ) : null}
        <div className="flex flex-col items-start gap-3">
          <ReportSheet slug={p.slug} name={p.name} />
          <AlertForm slug={p.slug} name={p.name} />
        </div>
      </Section>
    </div>
  );
}
