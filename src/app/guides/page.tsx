import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { CITIES, type CityId } from "@/lib/geo";
import { guides } from "@/lib/guides";
import { breadcrumbJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Weekend guides — forts, beaches, temples and more near your city",
  description:
    "Ranked weekend guides for Pune, Mumbai, Nashik, Kolhapur, Sambhajinagar and Nagpur: forts, beaches, temples, hill stations, treks, waterfalls, heritage sites and wildlife.",
  alternates: { canonical: "/guides" },
};

export default function GuidesIndex() {
  const cities = [...new Set(guides.map((g) => g.city))] as CityId[];
  return (
    <div className="py-10">
      <JsonLd data={breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }])} />
      <h1 className="font-display text-[48px] leading-[1.02]">Weekend guides</h1>
      <p className="mt-3 max-w-2xl text-[16px] text-muted">
        Pick your city and what you&apos;re in the mood for. Every list is ranked by this weekend&apos;s estimated demand.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cities.map((c) => (
          <section key={c} aria-labelledby={`g-${c}`} className="rounded-card border border-hairline bg-surface p-5 shadow-soft">
            <h2 id={`g-${c}`} className="font-display text-[28px]">
              {CITIES[c].name}
            </h2>
            <ul className="mt-3 space-y-1.5 text-[15px]">
              {guides
                .filter((g) => g.city === c)
                .map((g) => (
                  <li key={g.slug} className="flex justify-between gap-3">
                    <Link href={`/guides/${g.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                      {g.title}
                    </Link>
                    <span className="tabular text-[13px] text-muted">{g.items.length}</span>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
