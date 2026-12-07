import { Info } from "lucide-react";

export function Estimated({ className = "" }: { className?: string }) {
  return (
    <span className={`group relative inline-flex ${className}`}>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-2 py-0.5 text-[12px] text-muted"
        aria-label="Estimated. Official visitor numbers aren't public; this score is an estimate."
      >
        Estimated <Info size={12} aria-hidden />
      </button>
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-full z-30 mt-2 hidden w-64 max-w-[calc(100vw-48px)] rounded-xl bg-ink p-3 text-[12px] leading-snug text-white shadow-lift group-focus-within:block group-hover:block"
      >
        Official visitor numbers aren&apos;t public. This score is an estimate built from Wikipedia interest, weather,
        holidays and (soon) searches on this site.
      </span>
    </span>
  );
}
