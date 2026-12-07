import { placeViews } from "./data";
import { matchesFilter } from "./filter";
import { CITIES, roadKm, type CityId } from "./geo";
import type { Filter, PlaceView } from "./types";

type GuideType = { key: string; filter: Filter | null; title: string; mr: string; maxKm: number };

const TYPES: GuideType[] = [
  { key: "weekend-trips", filter: null, title: "Weekend trips", mr: "वीकेंड सहली", maxKm: 220 },
  { key: "forts", filter: "fort", title: "Forts", mr: "किल्ले", maxKm: 250 },
  { key: "beaches", filter: "beach", title: "Beaches", mr: "समुद्रकिनारे", maxKm: 350 },
  { key: "temples", filter: "temple", title: "Temples", mr: "मंदिरे", maxKm: 250 },
  { key: "hill-stations", filter: "hill", title: "Hill stations", mr: "थंड हवेची ठिकाणे", maxKm: 300 },
  { key: "treks", filter: "trek", title: "Treks", mr: "ट्रेक", maxKm: 250 },
  { key: "waterfalls-and-lakes", filter: "water", title: "Waterfalls and lakes", mr: "धबधबे व तलाव", maxKm: 250 },
  { key: "heritage-sites", filter: "heritage", title: "Heritage sites and caves", mr: "वारसा स्थळे व लेणी", maxKm: 300 },
  { key: "wildlife", filter: "wildlife", title: "Wildlife sanctuaries", mr: "अभयारण्ये", maxKm: 400 },
];

const GUIDE_CITIES: CityId[] = ["pune", "mumbai", "nashik", "kolhapur", "sambhajinagar", "nagpur"];
const MIN_PLACES = 3;

export type GuideItem = { place: PlaceView; km: number };
export type Guide = { slug: string; type: GuideType; city: CityId; title: string; items: GuideItem[] };

function build(type: GuideType, city: CityId): Guide {
  const origin = CITIES[city];
  const items = placeViews
    .filter((p) => p.category !== "city" && matchesFilter(p, type.filter))
    .map((place) => ({ place, km: roadKm(origin, place) }))
    .filter((x) => x.km > 10 && x.km <= type.maxKm)
    .sort((a, b) => b.place.score - a.place.score || a.km - b.km)
    .slice(0, 30);
  const prep = type.key === "weekend-trips" ? "from" : "near";
  return { slug: `${type.key}-${prep}-${city}`, type, city, title: `${type.title} ${prep} ${origin.name}`, items };
}

export const guides: Guide[] = TYPES.flatMap((t) => GUIDE_CITIES.map((c) => build(t, c))).filter((g) => g.items.length >= MIN_PLACES);

export function getGuide(slug: string) {
  return guides.find((g) => g.slug === slug) ?? null;
}

export function guidesFor(place: PlaceView, n = 3) {
  return guides.filter((g) => g.type.key !== "weekend-trips" && g.items.some((i) => i.place.slug === place.slug)).slice(0, n);
}

export const POPULAR_GUIDES = [
  "weekend-trips-from-pune",
  "weekend-trips-from-mumbai",
  "forts-near-pune",
  "beaches-near-mumbai",
  "temples-near-pune",
  "hill-stations-near-mumbai",
  "waterfalls-and-lakes-near-pune",
  "treks-near-mumbai",
].filter((s) => guides.some((g) => g.slug === s));
