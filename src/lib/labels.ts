import type { Category, Filter, Label } from "./types";

export const CATEGORY_LABEL: Record<Category, string> = {
  city: "City",
  tourist: "Getaway",
  fort: "Fort",
  religious: "Temple",
};

export const FILTERS: { id: Filter; label: string; mr: string }[] = [
  { id: "all", label: "All", mr: "सर्व" },
  { id: "fort", label: "Kille", mr: "किल्ले" },
  { id: "beach", label: "Beach", mr: "समुद्र" },
  { id: "religious", label: "Dev", mr: "देव" },
  { id: "trek", label: "Trek", mr: "ट्रेक" },
  { id: "city", label: "City", mr: "शहर" },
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

export const CROWD_TEXT = { kami: "Kami gardi", madhyam: "Madhyam gardi", jast: "Jast gardi" } as const;
