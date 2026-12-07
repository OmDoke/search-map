"use client";

import { CITIES, formatDrive, roadKm } from "@/lib/geo";
import { useStore } from "@/lib/store";

export function Distance({ lat, lng, long = false }: { lat: number; lng: number; long?: boolean }) {
  const city = useStore((s) => s.city);
  const km = roadKm(CITIES[city], { lat, lng });
  if (km < 8) return <span className="text-[12px] text-muted">In {CITIES[city].name}</span>;
  return (
    <span className="tabular text-[12px] text-muted">
      {km} km{long ? ` · ~${formatDrive(km)} from ${CITIES[city].name}` : ""}
    </span>
  );
}
