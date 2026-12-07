import MiniSearch from "minisearch";
import { matchesFilter } from "./filter";
import { CITIES, haversineKm, type CityId } from "./geo";
import type { Category, Filter } from "./types";

export type SearchDoc = {
  slug: string;
  name: string;
  mr: string;
  aliases: string[];
  category: Category;
  tags: string[];
  district: string;
  lat: number;
  lng: number;
  score: number;
  weatherFit: number | null;
};

export type Intent = { filter: Filter | null; near: CityId | null; text: string };

export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/w/g, "v")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/([a-z])\1+/g, "$1");
}

const FILTER_WORDS: Record<string, Filter> = {
  kille: "fort", killa: "fort", fort: "fort", forts: "fort", gad: "fort", "किल्ला": "fort", "किल्ले": "fort",
  beach: "beach", beaches: "beach", "समुद्रकिनारा": "beach", samudra: "beach", kinara: "beach", "समुद्र": "beach", "बीच": "beach",
  dev: "temple", mandir: "temple", temple: "temple", temples: "temple", darshan: "temple", "देव": "temple", "मंदिर": "temple", "मंदिरे": "temple",
  hill: "hill", hills: "hill", "hill-station": "hill", ghat: "hill",
  waterfall: "water", waterfalls: "water", dhabdhaba: "water", lake: "water", dam: "water", "धबधबा": "water",
  caves: "heritage", leni: "heritage", heritage: "heritage", "लेणी": "heritage",
  wildlife: "wildlife", safari: "wildlife", tiger: "wildlife", jungle: "wildlife",
  trek: "trek", trekking: "trek", hike: "trek", "ट्रेक": "trek",
  city: "city", shahar: "city", "शहर": "city",
};

const CITY_WORDS: Record<string, CityId> = {
  pune: "pune", "पुणे": "pune", mumbai: "mumbai", bombay: "mumbai", "मुंबई": "mumbai",
  nashik: "nashik", nasik: "nashik", nagpur: "nagpur", kolhapur: "kolhapur",
  aurangabad: "sambhajinagar", sambhajinagar: "sambhajinagar",
};

const NEAR_WORDS = new Set(["javal", "jawal", "near", "nearby", "pasun", "from", "जवळ"]);
const STOP_WORDS = new Set(["weekend", "1", "day", "one", "madhe", "kuthe", "jau", "trip", "best", "la", "in", "the", "paus", "rain"]);

export function parseIntent(q: string): Intent {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  let filter: Filter | null = null;
  let city: CityId | null = null;
  let near = false;
  const rest: string[] = [];
  for (const w of words) {
    if (FILTER_WORDS[w]) filter = FILTER_WORDS[w];
    else if (NEAR_WORDS.has(w)) near = true;
    else if (CITY_WORDS[w] && words.length > 1) city = CITY_WORDS[w];
    else if (!STOP_WORDS.has(w)) rest.push(w);
  }
  return { filter, near: city && (near || filter) ? city : null, text: city && !(near || filter) ? q : rest.join(" ") };
}

export function buildIndex(docs: SearchDoc[]) {
  const ms = new MiniSearch<SearchDoc>({
    idField: "slug",
    fields: ["name", "mr", "aliasText", "district"],
    extractField: (doc, field) =>
      field === "aliasText" ? doc.aliases.join(" ") : String((doc as Record<string, unknown>)[field] ?? ""),
    processTerm: (t) => normalize(t) || null,
    searchOptions: { fuzzy: 0.25, prefix: true, boost: { name: 3, mr: 3, aliasText: 2 } },
  });
  ms.addAll(docs);
  return ms;
}

export function search(ms: MiniSearch<SearchDoc>, docs: SearchDoc[], q: string, city: CityId, limit = 8) {
  const bySlug = new Map(docs.map((d) => [d.slug, d]));
  const intent = parseIntent(q.trim());
  const origin = CITIES[intent.near ?? city];
  const nq = normalize(intent.text.trim());
  const text = new Map<string, number>();
  if (nq) {
    const hits = ms.search(intent.text);
    const max = hits[0]?.score ?? 1;
    for (const h of hits) text.set(h.id as string, h.score / max);
  }
  const pool = nq ? [...text.keys()].map((s) => bySlug.get(s)!) : docs;
  return pool
    .filter((d) => matchesFilter(d, intent.filter))
    .map((d) => {
      const exact = nq && [d.name, d.mr, ...d.aliases].some((n) => normalize(n) === nq) ? 10 : 0;
      const dist = 1 - Math.min(haversineKm(origin, d), 300) / 300;
      const cat = intent.filter && matchesFilter(d, intent.filter) ? 1 : 0;
      const rank =
        exact +
        0.4 * (text.get(d.slug) ?? 0) +
        0.25 * (d.score / 100) +
        (intent.near ? 0.45 : 0.15) * dist +
        0.1 * cat +
        0.1 * (d.weatherFit ?? 0.5);
      return { doc: d, rank };
    })
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map((r) => r.doc);
}
