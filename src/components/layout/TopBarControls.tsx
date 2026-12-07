"use client";

import { useEffect } from "react";
import { CITIES, CITY_IDS, isCityId } from "@/lib/geo";
import { hydrateCity, setCity, useStore } from "@/lib/store";

function toggleLang() {
  const html = document.documentElement;
  const next = html.dataset.lang === "mr" ? "en" : "mr";
  html.dataset.lang = next;
  try {
    localStorage.setItem("sm-lang", next);
  } catch {}
}

export function TopBarControls() {
  const city = useStore((s) => s.city);
  useEffect(hydrateCity, []);

  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <label className="relative">
        <span className="sr-only">Your city</span>
        <select
          value={city}
          onChange={(e) => isCityId(e.target.value) && setCity(e.target.value)}
          className="h-10 w-[104px] appearance-none truncate rounded-full border border-hairline bg-surface pl-3 pr-7 text-[14px] font-medium sm:w-auto"
        >
          {CITY_IDS.map((id) => (
            <option key={id} value={id}>
              {CITIES[id].name}
            </option>
          ))}
        </select>
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-muted" aria-hidden>
          ▼
        </span>
      </label>
      <button
        type="button"
        onClick={toggleLang}
        className="h-10 rounded-full border border-hairline bg-surface px-3 text-[14px] font-medium"
        aria-label="Switch place names between English and Marathi"
      >
        <span className="en-only deva">मराठी</span>
        <span className="mr-only">EN</span>
      </button>
    </div>
  );
}
