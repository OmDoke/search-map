import { readFile, writeFile } from "node:fs/promises";
import { istDate, weekday } from "../src/lib/dates";
import type { Place } from "../src/lib/types";

const FILE = new URL("../src/data/trends.json", import.meta.url);
const ANCHOR = "lonavala";
const PER_REQUEST = 4;
const REFRESH_DAY = 4;
const MAX_AGE_DAYS = 8;
const STALE_DAYS = 10;
const DAY = 86_400_000;

export type TrendsCache = {
  fetchedAt: string;
  geo: string;
  places: Record<string, { ratio: number; level: number } | null>;
};

type SerpTrends = {
  interest_over_time?: { timeline_data?: { values: { extracted_value: number }[] }[] };
};

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const sum = (a: number[]) => a.reduce((s, v) => s + v, 0);
const term = (p: Place) => p.name.replaceAll(",", " ").replace(/\s+/g, " ").trim();

export function summarize(slugs: string[], series: number[][]) {
  const anchorMean = sum(series[0]) / series[0].length || 1;
  const out: TrendsCache["places"] = {};
  slugs.forEach((slug, j) => {
    const s = series[j];
    if (!s || sum(s) === 0) {
      out[slug] = null;
      return;
    }
    const ratio = (sum(s.slice(-7)) + 1) / (sum(s.slice(-14, -7)) + 1);
    out[slug] = { ratio: +ratio.toFixed(3), level: +(sum(s) / s.length / anchorMean).toFixed(4) };
  });
  return out;
}

async function batch(places: Place[], key: string) {
  const params = new URLSearchParams({
    engine: "google_trends",
    data_type: "TIMESERIES",
    geo: "IN-MH",
    date: "today 1-m",
    q: places.map(term).join(","),
    api_key: key,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params}`).catch(() => null);
  if (!res?.ok) return null;
  const json = (await res.json()) as SerpTrends;
  const timeline = json.interest_over_time?.timeline_data?.slice(0, -1);
  if (!timeline?.length) return null;
  return places.map((_, i) => timeline.map((t) => t.values[i]?.extracted_value ?? 0));
}

async function fetchAll(places: Place[], key: string): Promise<TrendsCache | null> {
  const anchor = places.find((p) => p.slug === ANCHOR);
  if (!anchor) return null;
  const others = places.filter((p) => p.slug !== ANCHOR);
  const out: TrendsCache["places"] = {};
  let failed = 0;
  let batches = 0;

  for (let i = 0; i < others.length; i += PER_REQUEST) {
    const group = [anchor, ...others.slice(i, i + PER_REQUEST)];
    batches++;
    const series = await batch(group, key);
    await sleep(1500);
    if (!series) {
      failed++;
      continue;
    }
    for (const [slug, v] of Object.entries(summarize(group.map((p) => p.slug), series))) {
      if (v || !(slug in out)) out[slug] = v;
    }
  }

  if (failed > batches / 2) return null;
  return { fetchedAt: new Date().toISOString(), geo: "IN-MH", places: out };
}

export async function loadTrends(places: Place[], now: Date) {
  const cache = await readFile(FILE, "utf8").then((s) => JSON.parse(s) as TrendsCache, () => null);
  const age = cache ? (now.getTime() - Date.parse(cache.fetchedAt)) / DAY : Infinity;
  const usable = age < STALE_DAYS ? cache : null;
  const key = process.env.SERPAPI_KEY;
  if (!key) return usable;

  const due = age >= MAX_AGE_DAYS || (weekday(istDate(now)) === REFRESH_DAY && age > 2);
  if (!due) return usable;

  const fresh = await fetchAll(places, key);
  if (!fresh) return usable;
  await writeFile(FILE, JSON.stringify(fresh) + "\n");
  return fresh;
}
