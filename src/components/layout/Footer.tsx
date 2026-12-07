import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-hairline">
      <div className="mx-auto grid max-w-[1280px] gap-8 px-4 py-10 text-[13px] text-muted sm:grid-cols-3">
        <div>
          <p className="font-display text-[22px] text-ink">Weekend Map</p>
          <p className="mt-1">Predicting Maharashtra&apos;s weekend from weekday signals. Free for travellers, always.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-1.5">
          <Link href="/weekend" className="hover:text-ink">This weekend&apos;s report</Link>
          <Link href="/guides" className="hover:text-ink">Weekend guides</Link>
          <Link href="/guides/forts-near-pune" className="hover:text-ink">Forts near Pune</Link>
          <Link href="/guides/beaches-near-mumbai" className="hover:text-ink">Beaches near Mumbai</Link>
          <Link href="/how-it-works" className="hover:text-ink">How the score works</Link>
          <Link href="/privacy" className="hover:text-ink">Privacy</Link>
        </nav>
        <div className="space-y-1.5">
          <p>
            Weather data by{" "}
            <a href="https://open-meteo.com/" className="underline" target="_blank" rel="noopener noreferrer">
              Open-Meteo.com
            </a>{" "}
            (CC BY 4.0)
          </p>
          <p>
            Map ©{" "}
            <a href="https://www.openstreetmap.org/copyright" className="underline" target="_blank" rel="noopener noreferrer">
              OpenStreetMap contributors
            </a>
            , tiles by OpenFreeMap
          </p>
          <p>Interest data: Wikimedia pageviews</p>
          <p>All scores are estimates, not official visitor counts.</p>
        </div>
      </div>
    </footer>
  );
}
