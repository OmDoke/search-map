import { describe, expect, it } from "vitest";
import { communitySignal, computeScore, labelFor } from "./score";
import { longWeekendFor, upcomingWeekend } from "./dates";

describe("computeScore", () => {
  it("renormalizes when signals are missing", () => {
    const r = computeScore({ wiki: 1, weather: 1, holiday: 1, own: null, trends: null });
    expect(r.score).toBe(100);
    expect(r.signalsUsed).toBe(3);
    expect(r.breakdown.reduce((s, b) => s + b.weight, 0)).toBeCloseTo(1);
  });

  it("returns low with no signals", () => {
    expect(computeScore({})).toMatchObject({ score: 0, label: "low", signalsUsed: 0 });
  });

  it("labels by threshold", () => {
    expect([labelFor(75), labelFor(74), labelFor(49)]).toEqual(["high", "medium", "low"]);
  });

  it("ignores community until 5 reports", () => {
    expect(communitySignal({ count: 4, crowd: "jast" })).toBeNull();
    expect(communitySignal({ count: 5, crowd: "jast" })).toBe(1);
  });
});

describe("weekend dates", () => {
  it("finds the coming weekend and long weekends", () => {
    expect(upcomingWeekend("2026-12-07")).toEqual({ sat: "2026-12-12", sun: "2026-12-13" });
    expect(longWeekendFor("2026-12-26", [{ date: "2026-12-25", name: "Christmas" }]).value).toBe(1);
  });
});
