import type { WeatherDay } from "./types";

export type WeatherKind = "clear" | "cloudy" | "fog" | "drizzle" | "rain" | "storm";

export function weatherKind(code: number): WeatherKind {
  if (code === 0) return "clear";
  if (code <= 3) return "cloudy";
  if (code === 45 || code === 48) return "fog";
  if (code >= 51 && code <= 57) return "drizzle";
  if (code >= 95) return "storm";
  return "rain";
}

export const WEATHER_LABEL: Record<WeatherKind, string> = {
  clear: "Sunny",
  cloudy: "Partly cloudy",
  fog: "Misty",
  drizzle: "Drizzle",
  rain: "Rain",
  storm: "Thunderstorm",
};

export function weatherFit(days: WeatherDay[], tags: string[]) {
  if (!days.length) return null;
  const rain = days.reduce((s, d) => s + d.rain, 0) / days.length / 100;
  const tmax = Math.max(...days.map((d) => d.tmax));
  const heat = tmax > 35 ? (tmax - 35) * 0.08 : 0;
  const beach = tags.includes("beach") ? 0.2 * rain : 0;
  return Math.min(1, Math.max(0, 1 - 0.6 * rain - heat - beach));
}
