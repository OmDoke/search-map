import type { Category, Filter } from "./types";

export function matchesFilter(d: { category: Category; tags: string[] }, f: Filter | null) {
  if (!f || f === "all") return true;
  if (f === "fort" || f === "religious" || f === "city") return d.category === f;
  return d.tags.includes(f);
}
