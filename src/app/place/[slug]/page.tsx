import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackButton } from "@/components/layout/BackButton";
import { PlaceDetail } from "@/components/place/PlaceDetail";
import { PlaceLink } from "@/components/place/PlaceLink";
import { JsonLd } from "@/components/seo/JsonLd";
import { PlaceName } from "@/components/ui/PlaceName";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { getPlace, nearby, placeViews, snapshot } from "@/lib/data";
import { CITIES, formatDrive, roadKm, type CityId } from "@/lib/geo";
import { guidesFor } from "@/lib/guides";
import { CATEGORY_LABEL, LABEL_TEXT } from "@/lib/labels";
import { breadcrumbJsonLd, placeJsonLd } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

const FROM: CityId[] = ["pune", "mumbai", "nashik"];

export function generateStaticParams() {
  return placeViews.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPlace((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} this weekend — crowd, weather & 1-day plan`,
    description: `${p.about} Weekend Score ${p.score}/100 (${LABEL_TEXT[p.label].toLowerCase()}), weekend weather and how to reach from Pune and Mumbai.`,
    alternates: { canonical: `/place/${p.slug}` },
    openGraph: { title: `${p.name} (${p.mr}) this weekend`, description: p.about },
  };
}

function PageSkeleton() {
  return (
    <div className="py-8" aria-busy="true">
      <div className="skeleton h-4 w-40 rounded" />
      <div className="mt-4 max-w-2xl space-y-4 rounded-card border border-hairline bg-surface p-5 sm:p-8">
        <div className="skeleton h-10 w-2/3 rounded-xl" />
        <div className="skeleton h-5 w-full rounded" />
        <div className="skeleton h-24 rounded-2xl" />
        <div className="skeleton h-40 rounded-2xl" />
      </div>
    </div>
  );
}

export default function PlacePage({ params }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <PlaceContent params={params} />
    </Suspense>
  );
}

async function PlaceContent({ params }: Props) {
  const p = getPlace((await params).slug);
  if (!p) notFound();
  const meta = { generatedAt: snapshot.generatedAt, nextUpdateAt: snapshot.nextUpdateAt };
  const related = guidesFor(p);
  return (
    <div className="grid gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <JsonLd data={placeJsonLd(p)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: `${CATEGORY_LABEL[p.category]}s`, path: "/guides" },
          { name: p.name, path: `/place/${p.slug}` },
        ])}
      />
      <article className="max-w-2xl">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <BackButton fallback="/" />
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted">
            <Link href="/" className="hover:text-ink">
              Map
            </Link>{" "}
            / <Link href="/guides" className="hover:text-ink">Guides</Link> / <span className="text-ink">{p.name}</span>
          </nav>
        </div>
        <div className="mt-4 rounded-card border border-hairline bg-surface p-5 shadow-soft sm:p-8">
          <PlaceDetail place={p} meta={meta} headingLevel={1} />
        </div>
        <section aria-labelledby="reach" className="mt-6 rounded-card border border-hairline bg-surface p-5 sm:p-8">
          <h2 id="reach" className="font-display text-[26px]">
            How far is {p.name}?
          </h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {FROM.map((c) => {
              const km = roadKm(CITIES[c], p);
              return (
                <li key={c} className="rounded-2xl bg-sand/60 px-4 py-3">
                  <p className="text-[13px] text-muted">From {CITIES[c].name}</p>
                  <p className="tabular text-[17px] font-semibold">
                    {km < 8 ? "In the city" : `~${km} km · ${formatDrive(km)}`}
                  </p>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] text-muted">Approximate road distance and drive time; check live traffic before leaving.</p>
        </section>
      </article>
      <aside className="space-y-8 lg:pt-10">
        <section aria-labelledby="nearby">
          <h2 id="nearby" className="font-display text-[24px]">
            Nearby options
          </h2>
          <ul className="mt-3 space-y-2">
            {nearby(p, 5).map((n) => (
              <li key={n.slug}>
                <PlaceLink slug={n.slug} className="flex items-center gap-3 rounded-2xl border border-hairline bg-surface px-3 py-2.5 hover:bg-sand/60">
                  <ScoreRing score={n.score} label={n.label} size={36} />
                  <span className="text-[15px] font-medium">
                    <PlaceName name={n.name} mr={n.mr} />
                  </span>
                </PlaceLink>
              </li>
            ))}
          </ul>
        </section>
        {related.length > 0 && (
          <section aria-labelledby="related">
            <h2 id="related" className="font-display text-[24px]">
              Related guides
            </h2>
            <ul className="mt-3 space-y-1.5 text-[15px]">
              {related.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`} className="font-medium text-forest underline-offset-4 hover:underline">
                    {g.title} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </aside>
    </div>
  );
}
