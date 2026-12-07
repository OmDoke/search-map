import type { Breakdown, Crowd, Label, SignalKey } from "./types";

export const WEIGHTS: Record<SignalKey, number> = {
  wiki: 0.25,
  own: 0.25,
  trends: 0.2,
  weather: 0.1,
  holiday: 0.1,
  community: 0.1,
};

export const SIGNAL_NAMES: Record<SignalKey, string> = {
  wiki: "Wikipedia interest",
  own: "Searches on this site",
  trends: "Google Trends",
  weather: "Weekend weather",
  holiday: "Holiday calendar",
  community: "Community reports",
};

export const MIN_COMMUNITY_REPORTS = 5;

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

export function growthToUnit(ratio: number) {
  return clamp((ratio - 0.8) / 1.2);
}

export function wikiSignal(ratio: number | null, popularityPercentile: number) {
  if (ratio === null) return null;
  return clamp(0.6 * growthToUnit(ratio) + 0.4 * popularityPercentile);
}

const CROWD_VALUE: Record<Crowd, number> = { kami: 0.2, madhyam: 0.6, jast: 1 };

export function communitySignal(c: { count: number; crowd: Crowd } | null) {
  if (!c || c.count < MIN_COMMUNITY_REPORTS) return null;
  return CROWD_VALUE[c.crowd];
}

export function labelFor(score: number): Label {
  if (score >= 75) return "high";
  if (score >= 50) return "medium";
  return "low";
}

export function computeScore(signals: Partial<Record<SignalKey, number | null>>) {
  const used = (Object.keys(WEIGHTS) as SignalKey[]).filter(
    (k) => signals[k] !== null && signals[k] !== undefined,
  );
  const total = used.reduce((s, k) => s + WEIGHTS[k], 0);
  if (total === 0) return { score: 0, label: "low" as Label, signalsUsed: 0, breakdown: [] as Breakdown[] };
  const breakdown: Breakdown[] = used.map((k) => ({
    key: k,
    value: clamp(signals[k] as number),
    weight: WEIGHTS[k] / total,
  }));
  const score = Math.round(100 * breakdown.reduce((s, b) => s + b.value * b.weight, 0));
  return { score, label: labelFor(score), signalsUsed: used.length, breakdown };
}
