export type CityId = "pune" | "mumbai" | "nashik" | "nagpur" | "kolhapur" | "sambhajinagar";

export const CITIES: Record<CityId, { name: string; mr: string; lat: number; lng: number }> = {
  pune: { name: "Pune", mr: "पुणे", lat: 18.5204, lng: 73.8567 },
  mumbai: { name: "Mumbai", mr: "मुंबई", lat: 19.076, lng: 72.8777 },
  nashik: { name: "Nashik", mr: "नाशिक", lat: 19.9975, lng: 73.7898 },
  nagpur: { name: "Nagpur", mr: "नागपूर", lat: 21.1458, lng: 79.0882 },
  kolhapur: { name: "Kolhapur", mr: "कोल्हापूर", lat: 16.705, lng: 74.2433 },
  sambhajinagar: { name: "Sambhajinagar", mr: "संभाजीनगर", lat: 19.8762, lng: 75.3433 },
};

export const CITY_IDS = Object.keys(CITIES) as CityId[];

export function isCityId(v: unknown): v is CityId {
  return typeof v === "string" && v in CITIES;
}

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function roadKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  return Math.round(haversineKm(a, b) * 1.3);
}

export function driveHours(km: number) {
  return km / 45;
}

export function formatDrive(km: number) {
  const h = driveHours(km);
  if (h < 1) return `${Math.max(10, Math.round((h * 60) / 10) * 10)} min`;
  return `${Math.round(h * 2) / 2} h`;
}
