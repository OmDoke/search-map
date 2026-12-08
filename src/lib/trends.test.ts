import { describe, expect, it } from "vitest";
import { summarize } from "../../ingest/trends";

describe("trends summarize", () => {
  it("measures week-over-week growth and level against the anchor", () => {
    const anchor = Array(14).fill(50);
    const rising = [...Array(7).fill(10), ...Array(7).fill(30)];
    const empty = Array(14).fill(0);
    const r = summarize(["lonavala", "kalsubai", "nowhere"], [anchor, rising, empty]);
    expect(r.lonavala).toEqual({ ratio: 1, level: 1 });
    expect(r.kalsubai!.ratio).toBeCloseTo(211 / 71, 2);
    expect(r.kalsubai!.level).toBeCloseTo(0.4, 3);
    expect(r.nowhere).toBeNull();
  });
});
