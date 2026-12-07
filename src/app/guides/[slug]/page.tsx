import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/layout/BackButton";
import { PlaceLink } from "@/components/place/PlaceLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { Estimated } from "@/components/ui/Estimated";
import { PlaceName } from "@/components/ui/PlaceName";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { Trend } from "@/components/ui/Trend";
import { snapshot } from "@/lib/data";
import { formatDay, formatTime } from "@/lib/dates";
import { CITIES, formatDrive } from "@/lib/geo";
import { getGuide, guides } from "@/lib/guides";
import { bestTime, CATEGORY_LABEL, LABEL_TEXT } from "@/lib/labels";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = getGuide((await params).slug);
  if (!g) return {};
  const top = g.items.slice(0, 3).map((i) => i.place.name).join(", ");
  return {
    title: `${g.items.length} ${g.title} — ranked for this weekend`,
    description: `Best ${g.title.toLowerCase()} for this weekend, ranked by estimated demand: ${top} and more. Distance, drive time, weather and best season for each.`,
    alternates: { canonical: `/guides/${g.slug}` },
  };
}

function PageSkeleton() {
  return (
    <div className="space-y-3 py-10" aria-busy="true">
      <div className="skeleton h-4 w-48 rounded" />
      <div className="skeleton h-12 w-2/3 rounded-xl" />
      <div className="skeleton h-5 w-full max-w-2xl rounded" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="skeleton h-28 rounded-card" />
      ))}
    </div>
  );
}

export default function GuidePage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <GuideContent params={params} />
    </Suspense>
  );
}

async function GuideContent({ params }: Props) {
  const g = getGuide((await params).slug);
  if (!g) notFound();
  const city = CITIES[g.city];
  const sameCity = guides.filter((x) => x.city === g.city && x.slug !== g.slug);
  const sameType = guides.filter((x) => x.type.key === g.type.key && x.slug !== g.slug);

  return (
    <div className="py-10">
      <JsonLd data={itemListJsonLd(g.title, g.items.map((i) => i.place))} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Guides", path: "/guides" },
          { name: g.title, path: `/guides/${g.slug}` },
        ])}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <BackButton fallback="/guides" />
        <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
          <Link href="/" className="hover:text-ink">
            Map
          </Link>{" "}
          / <Link href="/guides" className="hover:text-ink">Guides</Link> / <span className="text-ink">{g.title}</span>
        </nav>
      </div>
      <h1 className="mt-3 max-w-3xl font-display text-[44px] leading-[1.02] sm:text-[56px]">{g.title}</h1>
      <p className="deva mt-1 text-[18px] text-muted" lang="mr">
        {g.type.mr} · {city.mr}
      </p>
      <p className="mt-4 max-w-2xl text-[16px] text-muted">
        {g.items.length} places within reach of {city.name}, ranked by estimated demand for the weekend of{" "}
        {formatDay(snapshot.weekend.sat)}. Scores update every 3 hours — the higher the score, the busier it is likely to be.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-[13px] text-muted">
        <span>Updated {formatTime(snapshot.generatedAt)}</span>
        <Estimated />
      </div>

      <ol className="mt-8 space-y-3">
        {g.items.map(({ place: p, km }, i) => (
          <li key={p.slug} className="rounded-card border border-hairline bg-surface p-4 shadow-soft sm:p-5">
            <PlaceLink slug={p.slug} className="flex items-start gap-4">
              <span className="tabular w-7 shrink-0 pt-1 font-display text-[28px] leading-none text-muted">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-x-3">
                  <span className="text-[18px] font-semibold">
                    <PlaceName name={p.name} mr={p.mr} sub />
                  </span>
                  <span className="text-[12px] text-muted">
                    {CATEGORY_LABEL[p.category]} · {p.district}
                  </span>
                </span>
                <span className="mt-1 block text-[14px] text-ink/80">{p.about}</span>
                <span className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-muted">
                  <span className="tabular">
                    ~{km} km · {formatDrive(km)} from {city.name}
                  </span>
                  <span>Best: {bestTime(p.category, p.tags).split(" — ")[0].split(",")[0]}</span>
                  <span>{LABEL_TEXT[p.label]}</span>
                  <Trend growth={p.weekGrowth} />
                </span>
              </span>
              <ScoreRing score={p.score} label={p.label} size={48} />
            </PlaceLink>
          </li>
        ))}
      </ol>

      <div className="mt-12 grid gap-8 md:grid-cols-2">
        {sameCity.length > 0 && (
          <section aria-labelledby="more-city">
            <h2 id="more-city" className="font-display text-[26px]">
              More around {city.name}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {sameCity.map((x) => (
                <li key={x.slug}>
                  <Link href={`/guides/${x.slug}`} className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-3 text-[14px] hover:bg-sand">
                    {x.type.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        {sameType.length > 0 && (
          <section aria-labelledby="more-type">
            <h2 id="more-type" className="font-display text-[26px]">
              {g.type.title} from other cities
            </h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {sameType.map((x) => (
                <li key={x.slug}>
                  <Link href={`/guides/${x.slug}`} className="inline-flex h-9 items-center rounded-full border border-hairline bg-surface px-3 text-[14px] hover:bg-sand">
                    {CITIES[x.city].name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
