import { readFile, writeFile } from "node:fs/promises";
import { addDays, istDate, longWeekendFor, nextLongWeekend, upcomingWeekend, weekday, type Holiday } from "../src/lib/dates";
import { communitySignal, computeScore, growthToUnit, wikiSignal } from "../src/lib/score";
import type { Place, PlaceSignals, Snapshot } from "../src/lib/types";
import { weatherFit } from "../src/lib/weather";
import { fetchWeather, fetchWikiViews, type DailyViews } from "./sources";
import { client, communityPulse, ownGrowth, sendAlerts } from "./supabase";
import { loadTrends } from "./trends";

try {
  process.loadEnvFile(new URL("../.env.local", import.meta.url));
} catch {}

const DATA = new URL("../src/data/", import.meta.url);
const readJson = async <T>(f: string, fallback: T): Promise<T> =>
  readFile(new URL(f, DATA), "utf8").then((s) => JSON.parse(s) as T, () => fallback);

type History = Record<string, Record<string, number>>;

const NO_PAGE_PERCENTILE = 0.15;

function sum(v: DailyViews, from: number, to: number) {
  return v.slice(from, to).reduce((s, d) => s + d.views, 0);
}

function accuracy(history: History, wiki: Record<string, DailyViews | null>) {
  const latest = Object.values(wiki).flatMap((v) => v?.map((d) => d.date) ?? []).sort().at(-1);
  if (!latest) return null;
  let sun = latest;
  while (weekday(sun) !== 0) sun = addDays(sun, -1);
  const sat = addDays(sun, -1);
  const predicted = history[addDays(sat, -1)];
  if (!predicted) return null;
  let hits = 0;
  let n = 0;
  for (const [slug, views] of Object.entries(wiki)) {
    if (!views || predicted[slug] === undefined) continue;
    const at = (d: string) => views.find((x) => x.date === d)?.views;
    const cur = [at(sat), at(sun)];
    const prev = [at(addDays(sat, -7)), at(addDays(sun, -7))];
    if ([...cur, ...prev].some((x) => x === undefined)) continue;
    const up = cur[0]! + cur[1]! >= prev[0]! + prev[1]!;
    hits += Number(up === predicted[slug] >= 50);
    n++;
  }
  return n ? { pct: Math.round((100 * hits) / n), weekendOf: sat, n } : null;
}

async function main() {
  const now = new Date();
  const today = istDate(now);
  const weekend = upcomingWeekend(today);
  const places = await readJson<Place[]>("places.json", []);
  const { holidays } = await readJson<{ holidays: Holiday[] }>("holidays.json", { holidays: [] });
  const prev = await readJson<Snapshot | null>("snapshot.json", null);
  const history = await readJson<History>("history.json", {});

  const wiki = await fetchWikiViews(places, addDays(today, -21), addDays(today, -1));
  const wikiOk = Object.values(wiki).filter(Boolean).length >= places.length / 2;
  const fresh = await fetchWeather(places, [weekend.sat, weekend.sun]);
  const weather =
    fresh ?? (prev?.weekend.sat === weekend.sat ? Object.fromEntries(places.map((p) => [p.slug, prev.places[p.slug]?.weather ?? []])) : null);
  const holiday = longWeekendFor(weekend.sat, holidays);

  const db = client();
  const own = db ? await ownGrowth(db, now) : null;
  const community = db ? await communityPulse(db, now) : null;
  const trends = await loadTrends(places, now);
  const trendLevels = Object.entries(trends?.places ?? {})
    .filter(([, v]) => v !== null)
    .sort((a, b) => a[1]!.level - b[1]!.level)
    .map(([k]) => k);
  const trendsSignal = (slug: string) => {
    const t = trends?.places[slug];
    if (!t) return null;
    const pct = trendLevels.length > 1 ? trendLevels.indexOf(slug) / (trendLevels.length - 1) : 0.5;
    return wikiSignal(t.ratio, pct);
  };

  const last7 = Object.fromEntries(
    Object.entries(wiki).map(([k, v]) => [k, v && v.length >= 14 ? sum(v, -7, v.length) : null]),
  );
  const ranked = Object.entries(last7)
    .filter(([, v]) => v !== null)
    .sort((a, b) => (a[1] as number) - (b[1] as number))
    .map(([k]) => k);

  const ratios = Object.fromEntries(
    places.map((p) => {
      const v = wiki[p.slug];
      return [p.slug, v && v.length >= 14 ? (sum(v, -7, v.length) + 1) / (sum(v, -14, -7) + 1) : null];
    }),
  );
  const nearestRatio = (p: Place) =>
    places
      .filter((q) => ratios[q.slug] !== null)
      .map((q) => ({ r: ratios[q.slug] as number, d: Math.hypot(q.lat - p.lat, q.lng - p.lng) }))
      .sort((a, b) => a.d - b.d)[0]?.r ?? null;

  const out: Record<string, PlaceSignals> = {};
  for (const p of places) {
    const views = wiki[p.slug];
    const pageRatio = ratios[p.slug];
    const ratio = pageRatio ?? (wikiOk ? nearestRatio(p) : null);
    const pct = pageRatio === null ? NO_PAGE_PERCENTILE : ranked.length > 1 ? ranked.indexOf(p.slug) / (ranked.length - 1) : 0.5;
    const days = weather?.[p.slug] ?? [];
    const fit = weatherFit(days, p.tags);
    const comm = community?.[p.slug] ?? null;
    const result = computeScore({
      wiki: wikiSignal(ratio, Math.max(0, pct)),
      own: own?.[p.slug] !== undefined ? growthToUnit(own[p.slug]) : null,
      trends: trendsSignal(p.slug),
      weather: fit,
      holiday: holiday.value,
      community: communitySignal(comm),
    });
    out[p.slug] = {
      ...result,
      breakdown: result.breakdown.map((b) => ({ ...b, value: +b.value.toFixed(3), weight: +b.weight.toFixed(3) })),
      trend: views ? views.slice(-7).map((d) => d.views) : [],
      weekGrowth: pageRatio === null ? null : +(pageRatio - 1).toFixed(3),
      weather: days,
      weatherFit: fit === null ? null : +fit.toFixed(3),
      community: comm,
    };
  }

  history[today] = Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.score]));
  for (const d of Object.keys(history)) if (d < addDays(today, -60)) delete history[d];

  const snapshot: Snapshot = {
    generatedAt: now.toISOString(),
    nextUpdateAt: new Date(now.getTime() + 3 * 3_600_000).toISOString(),
    weekend,
    sources: {
      wiki: wikiOk,
      own: own !== null,
      trends: trendLevels.length > 0,
      weather: weather !== null,
      holiday: true,
      community: community !== null && Object.values(community).some((c) => c.count >= 5),
    },
    longWeekend: holiday.info,
    nextLongWeekend: nextLongWeekend(today, holidays),
    accuracy: accuracy(history, wiki) ?? prev?.accuracy ?? null,
    places: out,
  };

  await writeFile(new URL("snapshot.json", DATA), JSON.stringify(snapshot) + "\n");
  await writeFile(new URL("history.json", DATA), JSON.stringify(history) + "\n");

  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const sent = db
    ? await sendAlerts(db, Object.fromEntries(places.map((p) => [p.slug, { name: p.name, score: out[p.slug].score }])), site)
    : 0;

  const ok = Object.values(wiki).filter(Boolean).length;
  console.log(`snapshot ${today} weekend=${weekend.sat} wiki=${ok}/${places.length} weather=${!!fresh} trends=${trendLevels.length} own=${!!own} alerts=${sent}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
