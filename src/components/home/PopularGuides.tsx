import Link from "next/link";
import { getGuide, POPULAR_GUIDES } from "@/lib/guides";

export function PopularGuides() {
  const list = POPULAR_GUIDES.map(getGuide).filter((g) => g !== null);
  return (
    <section aria-labelledby="guides">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 id="guides" className="font-display text-[36px] leading-none">
          Plan by city
        </h2>
        <Link href="/guides" className="text-[14px] font-medium text-forest underline-offset-4 hover:underline">
          All guides →
        </Link>
      </div>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((g) => (
          <li key={g.slug}>
            <Link
              href={`/guides/${g.slug}`}
              className="flex h-full flex-col justify-between rounded-card border border-hairline bg-surface p-5 shadow-soft transition-transform duration-200 hover:-translate-y-0.5"
            >
              <span className="font-display text-[22px] leading-tight">{g.title}</span>
              <span className="mt-3 truncate text-[13px] text-muted">
                {g.items
                  .slice(0, 3)
                  .map((i) => i.place.name)
                  .join(" · ")}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
