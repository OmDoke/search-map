import placesJson from "@/data/places.json";
import snapshotJson from "@/data/snapshot.json";
import type { Place, PlaceView, Snapshot } from "./types";
import type { SearchDoc } from "./search";

export const snapshot = snapshotJson as Snapshot;
const places = placesJson as Place[];

const EMPTY = {
  score: 0,
  label: "low" as const,
  signalsUsed: 0,
  breakdown: [],
  trend: [],
  weekGrowth: null,
  weather: [],
  weatherFit: null,
  community: null,
};

export const placeViews: PlaceView[] = places
  .map((p) => ({ ...p, ...EMPTY, ...snapshot.places[p.slug] }))
  .sort((a, b) => b.score - a.score);

export function getPlace(slug: string) {
  return placeViews.find((p) => p.slug === slug) ?? null;
}

export function nearby(p: PlaceView, n = 4) {
  return placeViews
    .filter((x) => x.slug !== p.slug)
    .map((x) => ({ x, d: Math.hypot(x.lat - p.lat, x.lng - p.lng) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map((r) => r.x);
}

export const searchDocs: SearchDoc[] = placeViews.map((p) => ({
  slug: p.slug,
  name: p.name,
  mr: p.mr,
  aliases: p.aliases,
  category: p.category,
  tags: p.tags,
  district: p.district,
  lat: p.lat,
  lng: p.lng,
  score: p.score,
  weatherFit: p.weatherFit,
}));
