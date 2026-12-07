import type { Category, Filter } from "./types";

export function matchesFilter(d: { category: Category; tags: string[] }, f: Filter | null) {
  if (!f || f === "all") return true;
  if (f === "city") return d.category === "city";
  if (f === "fort") return d.category === "fort" || d.tags.includes("fort");
  if (f === "temple") return d.category === "religious" || d.tags.includes("temple");
  if (f === "water") return d.tags.includes("waterfall") || d.tags.includes("lake");
  return d.tags.includes(f);
}
