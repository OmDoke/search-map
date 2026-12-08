export type Category = "city" | "tourist" | "fort" | "religious";
export type Label = "high" | "medium" | "low";
export type SignalKey = "wiki" | "own" | "trends" | "weather" | "holiday" | "community";
export type Filter = "all" | "fort" | "beach" | "temple" | "hill" | "trek" | "water" | "heritage" | "wildlife" | "city";
export type Crowd = "kami" | "madhyam" | "jast";

export type Place = {
  slug: string;
  name: string;
  mr: string;
  category: Category;
  tags: string[];
  district: string;
  lat: number;
  lng: number;
  wiki: string;
  wiki_mr: string;
  wiki_hi: string;
  aliases: string[];
  about: string;
};

export type Breakdown = { key: SignalKey; value: number; weight: number };

export type WeatherDay = { date: string; code: number; tmax: number; rain: number };

export type PlaceSignals = {
  score: number;
  label: Label;
  signalsUsed: number;
  breakdown: Breakdown[];
  trend: number[];
  weekGrowth: number | null;
  weather: WeatherDay[];
  weatherFit: number | null;
  community: { count: number; crowd: Crowd } | null;
};

export type Snapshot = {
  generatedAt: string;
  nextUpdateAt: string;
  weekend: { sat: string; sun: string };
  sources: Record<SignalKey, boolean>;
  longWeekend: { name: string; dates: string[] } | null;
  nextLongWeekend: { name: string; date: string } | null;
  accuracy: { pct: number; weekendOf: string; n: number } | null;
  places: Record<string, PlaceSignals>;
};

export type PlaceView = Place & PlaceSignals;
