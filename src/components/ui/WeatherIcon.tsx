import { CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSun, Sun } from "lucide-react";
import { WEATHER_LABEL, weatherKind } from "@/lib/weather";

const ICONS = { clear: Sun, cloudy: CloudSun, fog: CloudFog, drizzle: CloudDrizzle, rain: CloudRain, storm: CloudLightning };

export function WeatherIcon({ code, size = 18 }: { code: number; size?: number }) {
  const kind = weatherKind(code);
  const Icon = ICONS[kind];
  return <Icon size={size} aria-label={WEATHER_LABEL[kind]} className={kind === "clear" ? "text-saffron" : "text-muted"} />;
}
