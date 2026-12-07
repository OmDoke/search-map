import { describe, expect, it } from "vitest";
import placesJson from "../data/places.json";
import { buildIndex, search, type SearchDoc } from "./search";

const docs: SearchDoc[] = (placesJson as Omit<SearchDoc, "score" | "weatherFit">[]).map((p) => ({
  ...p,
  score: 50,
  weatherFit: 0.5,
}));
const ms = buildIndex(docs);
const top = (q: string) => search(ms, docs, q, "pune")[0]?.slug;

describe("search", () => {
  it("handles Roman spelling variants", () => {
    expect(top("lonavle")).toBe("lonavala");
    expect(top("alibaug")).toBe("alibag");
    expect(top("sinhgad")).toBe("sinhagad");
  });

  it("handles Devanagari", () => {
    expect(top("लोणावळा")).toBe("lonavala");
  });

  it("understands intent queries", () => {
    const r = search(ms, docs, "kille pune javal", "mumbai");
    expect(r.every((d) => d.category === "fort")).toBe(true);
    expect(["sinhagad", "purandar", "rajgad", "torna"]).toContain(r[0].slug);
  });
});
