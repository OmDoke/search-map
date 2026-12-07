import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, Mukta } from "next/font/google";
import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { MobileNav, MobileNavFallback, PageViewTracker } from "@/components/layout/NavLinks";
import { TopBar } from "@/components/layout/TopBar";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const instrument = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const mukta = Mukta({ variable: "--font-mukta", subsets: ["devanagari"], weight: ["400", "600"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — where Maharashtra goes this weekend`, template: `%s · ${SITE_NAME}` },
  description:
    "Live weekend-demand map for Maharashtra. See which forts, beaches, hill stations and temples will be busy this Saturday–Sunday, with weather and a 1-day plan.",
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_IN" },
};

export const viewport: Viewport = { themeColor: "#faf8f4", width: "device-width", initialScale: 1, viewportFit: "cover" };

const LANG_SCRIPT = `try{var l=localStorage.getItem("sm-lang");if(l==="mr")document.documentElement.dataset.lang="mr"}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${instrument.variable} ${mukta.variable} antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-canvas pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[70] focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-white">
          Skip to content
        </a>
        <TopBar />
        <main id="main" className="mx-auto max-w-[1280px] px-4">
          {children}
        </main>
        <Footer />
        <Suspense fallback={<MobileNavFallback />}>
          <MobileNav />
          <PageViewTracker />
        </Suspense>
      </body>
    </html>
  );
}
