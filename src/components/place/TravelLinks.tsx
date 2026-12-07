"use client";

import { BedDouble, Car, Share2 } from "lucide-react";
import { CITIES } from "@/lib/geo";
import { SITE_URL } from "@/lib/site";
import { useStore } from "@/lib/store";

const btn =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl border px-3 text-[14px] font-medium transition-colors duration-150";
const plain = `${btn} border-hairline bg-surface hover:bg-sand`;

export function TravelLinks({ name, lat, lng, slug, score }: { name: string; lat: number; lng: number; slug: string; score: number }) {
  const city = useStore((s) => s.city);
  const c = CITIES[city];
  const directions = `https://www.google.com/maps/dir/?api=1&origin=${c.lat},${c.lng}&destination=${lat},${lng}&travelmode=driving`;
  const stays = `https://www.google.com/maps/search/${encodeURIComponent(`hotels near ${name} Maharashtra`)}`;
  const share = `https://wa.me/?text=${encodeURIComponent(
    `${name} this weekend: Weekend Score ${score}/100 (estimated). Plan here: ${SITE_URL}/place/${slug}`,
  )}`;
  return (
    <div className="flex flex-wrap gap-2">
      <a className={plain} href={directions} target="_blank" rel="noopener noreferrer">
        <Car size={16} aria-hidden /> Travel
      </a>
      <a className={plain} href={stays} target="_blank" rel="noopener noreferrer">
        <BedDouble size={16} aria-hidden /> Stay
      </a>
      <a className={`${btn} border-forest bg-forest text-white hover:bg-forest/90`} href={share} target="_blank" rel="noopener noreferrer">
        <Share2 size={16} aria-hidden /> WhatsApp
      </a>
    </div>
  );
}
