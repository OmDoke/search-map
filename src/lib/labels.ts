import type { Category, Crowd, Filter, Label } from "./types";

export const CATEGORY_LABEL: Record<Category, string> = {
  city: "City",
  tourist: "Getaway",
  fort: "Fort",
  religious: "Temple",
};

export const FILTERS: { id: Filter; label: string; mr: string }[] = [
  { id: "all", label: "All", mr: "सर्व" },
  { id: "fort", label: "Forts", mr: "किल्ले" },
  { id: "beach", label: "Beaches", mr: "समुद्रकिनारे" },
  { id: "temple", label: "Temples", mr: "मंदिरे" },
  { id: "hill", label: "Hill stations", mr: "थंड हवेची ठिकाणे" },
  { id: "trek", label: "Treks", mr: "ट्रेक" },
  { id: "water", label: "Waterfalls & lakes", mr: "धबधबे व तलाव" },
  { id: "heritage", label: "Heritage", mr: "वारसा स्थळे" },
  { id: "wildlife", label: "Wildlife", mr: "वन्यजीव" },
  { id: "city", label: "Cities", mr: "शहरे" },
];

export const LABEL_TEXT: Record<Label, string> = {
  high: "High demand",
  medium: "Medium demand",
  low: "Low demand",
};

export const LABEL_COLOR: Record<Label, string> = {
  high: "var(--color-saffron)",
  medium: "var(--color-warning)",
  low: "#b9b2a6",
};

export const CROWD_TEXT: Record<Crowd, string> = { kami: "Low crowd", madhyam: "Medium crowd", jast: "Very crowded" };

export const BEST_TIME: Record<string, string> = {
  fort: "June to February — green in the monsoon, clear views in winter",
  trek: "June to February — avoid the hottest months of April and May",
  beach: "October to March, when the sea is calm",
  hill: "June to September for the monsoon, October to February for cool weather",
  waterfall: "July to September, when the falls are fullest",
  lake: "July to February",
  temple: "All year — weekday mornings are the least crowded",
  heritage: "October to March",
  wildlife: "October to June — most parks close in the monsoon",
  city: "October to February",
};

export function bestTime(category: Category, tags: string[]) {
  const key = category === "fort" ? "fort" : category === "religious" ? "temple" : category === "city" ? "city" : tags[0];
  return BEST_TIME[key] ?? BEST_TIME.city;
}
