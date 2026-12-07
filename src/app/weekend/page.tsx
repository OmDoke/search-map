import type { Metadata } from "next";
import { Share2 } from "lucide-react";
import { TopTen } from "@/components/home/TopTen";
import { Estimated } from "@/components/ui/Estimated";
import { placeViews, snapshot } from "@/lib/data";
import { formatDay, formatTime } from "@/lib/dates";
import { CATEGORY_LABEL } from "@/lib/labels";
import { SITE_URL } from "@/lib/site";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "Weekend Report",
  description: "This weekend's most in-demand places in Maharashtra, by category, with weather and holiday notes.",
};

const CATS: Category[] = ["fort", "tourist", "religious", "city"];

export default function WeekendReport() {
  const range = `${formatDay(snapshot.weekend.sat)} – ${formatDay(snapshot.weekend.sun)}`;
  const top3 = placeViews.slice(0, 3).map((p, i) => `${i + 1}. ${p.name} (${p.score})`).join("\n");
  const share = `https://wa.me/?text=${encodeURIComponent(`Weekend Report ${range}\n${top3}\n\nFull list: ${SITE_URL}/weekend`)}`;

  return (
    <div className="py-10">
      <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-forest">Weekend Report · {range}</p>
      <h1 className="mt-2 max-w-3xl font-display text-[44px] leading-[1.02] sm:text-[60px]">
        {placeViews[0].name} leads this weekend
      </h1>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span>Updated {formatTime(snapshot.generatedAt)}</span>
        <Estimated />
        <a
          href={share}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-full bg-forest px-4 text-[14px] font-medium text-white"
        >
          <Share2 size={15} aria-hidden /> Share on WhatsApp
        </a>
      </div>
      {snapshot.longWeekend && (
        <p className="mt-6 rounded-card bg-saffron/10 px-5 py-4 text-[15px]">
          <strong>Long weekend:</strong> {snapshot.longWeekend.name}. Roads to hill stations and the Konkan fill up from Friday evening.
        </p>
      )}

      <div className="mt-10">
        <TopTen places={placeViews} title="Top 10 overall" />
      </div>

      <section className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4" aria-label="Best by category">
        {CATS.map((c) => {
          const best = placeViews.filter((p) => p.category === c).slice(0, 3);
          return (
            <div key={c} className="rounded-card border border-hairline bg-surface p-5 shadow-soft">
              <h2 className="font-display text-[24px]">Best {CATEGORY_LABEL[c].toLowerCase()}s</h2>
              <ol className="mt-2 space-y-1.5 text-[15px]">
                {best.map((p) => (
                  <li key={p.slug} className="flex justify-between gap-2">
                    <a href={`/place/${p.slug}`} className="truncate hover:underline">
                      {p.name}
                    </a>
                    <span className="tabular font-semibold">{p.score}</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </section>
    </div>
  );
}
