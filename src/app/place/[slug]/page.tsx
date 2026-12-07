import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PlaceDetail } from "@/components/place/PlaceDetail";
import { PlaceLink } from "@/components/place/PlaceLink";
import { PlaceName } from "@/components/ui/PlaceName";
import { ScoreRing } from "@/components/ui/ScoreRing";
import { getPlace, nearby, placeViews, snapshot } from "@/lib/data";
import { LABEL_TEXT } from "@/lib/labels";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return placeViews.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getPlace((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} this weekend`,
    description: `${p.name} (${p.mr}) Weekend Score ${p.score}/100 — ${LABEL_TEXT[p.label].toLowerCase()}. Weather, crowd estimate and a 1-day plan.`,
    alternates: { canonical: `/place/${p.slug}` },
  };
}

export default async function PlacePage({ params }: Props) {
  const p = getPlace((await params).slug);
  if (!p) notFound();
  const meta = { generatedAt: snapshot.generatedAt, nextUpdateAt: snapshot.nextUpdateAt };
  return (
    <div className="grid gap-10 py-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <article className="max-w-2xl">
        <Link href="/" className="text-[13px] font-medium text-forest">
          ← Back to map
        </Link>
        <div className="mt-4 rounded-card border border-hairline bg-surface p-5 shadow-soft sm:p-8">
          <PlaceDetail place={p} meta={meta} headingLevel={1} />
        </div>
      </article>
      <aside aria-labelledby="nearby" className="lg:pt-10">
        <h2 id="nearby" className="font-display text-[24px]">
          Nearby options
        </h2>
        <ul className="mt-3 space-y-2">
          {nearby(p).map((n) => (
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
      </aside>
    </div>
  );
}
