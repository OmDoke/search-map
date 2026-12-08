import { addDays } from "../src/lib/dates";
import type { Place, WeatherDay } from "../src/lib/types";

const UA = "MaharashtraSearchMap/0.1 (https://github.com/OmDoke/search-map)";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson(url: string, tries = 4): Promise<unknown | null> {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { "User-Agent": UA, "Api-User-Agent": UA } }).catch(() => null);
    if (res?.ok) return res.json();
    if (res && res.status !== 429 && res.status < 500) return null;
    await sleep(1500 * 2 ** i);
  }
  return null;
}

export type DailyViews = { date: string; views: number }[];

const WIKIS = [
  { project: "en.wikipedia", title: (p: Place) => p.wiki },
  { project: "mr.wikipedia", title: (p: Place) => p.wiki_mr },
  { project: "hi.wikipedia", title: (p: Place) => p.wiki_hi },
];

async function articleViews(project: string, title: string, start: string, end: string) {
  const ymd = (d: string) => d.replaceAll("-", "");
  const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${project}/all-access/user/${encodeURIComponent(title)}/daily/${ymd(start)}/${ymd(end)}`;
  const json = (await getJson(url)) as { items?: { timestamp: string; views: number }[] } | null;
  await sleep(350);
  if (!json?.items) return null;
  return new Map(json.items.map((i) => [`${i.timestamp.slice(0, 4)}-${i.timestamp.slice(4, 6)}-${i.timestamp.slice(6, 8)}`, i.views]));
}

export async function fetchWikiViews(places: Place[], start: string, end: string) {
  const out: Record<string, DailyViews | null> = {};
  for (const p of places) {
    const total = new Map<string, number>();
    let found = false;
    for (const w of WIKIS) {
      const title = w.title(p);
      if (!title) continue;
      const got = await articleViews(w.project, title, start, end);
      if (!got) continue;
      found = true;
      for (const [d, v] of got) total.set(d, (total.get(d) ?? 0) + v);
    }
    if (!found) {
      out[p.slug] = null;
      continue;
    }
    const last = [...total.keys()].sort().at(-1) ?? end;
    const days: DailyViews = [];
    for (let d = start; d <= last; d = addDays(d, 1)) days.push({ date: d, views: total.get(d) ?? 0 });
    out[p.slug] = days;
  }
  return out;
}

type MeteoDaily = {
  daily: { time: string[]; weather_code: number[]; temperature_2m_max: number[]; precipitation_probability_max: (number | null)[] };
};

export async function fetchWeather(places: Place[], days: string[]) {
  const params = new URLSearchParams({
    latitude: places.map((p) => p.lat).join(","),
    longitude: places.map((p) => p.lng).join(","),
    daily: "weather_code,temperature_2m_max,precipitation_probability_max",
    timezone: "Asia/Kolkata",
    forecast_days: "10",
  });
  const json = (await getJson(`https://api.open-meteo.com/v1/forecast?${params}`)) as MeteoDaily[] | MeteoDaily | null;
  if (!json) return null;
  const list = Array.isArray(json) ? json : [json];
  const out: Record<string, WeatherDay[]> = {};
  places.forEach((p, i) => {
    const d = list[i]?.daily;
    if (!d) return;
    out[p.slug] = d.time
      .map((date, j) => ({
        date,
        code: d.weather_code[j],
        tmax: Math.round(d.temperature_2m_max[j]),
        rain: d.precipitation_probability_max[j] ?? 0,
      }))
      .filter((w) => days.includes(w.date));
  });
  return out;
}
