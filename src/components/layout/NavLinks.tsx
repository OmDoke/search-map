"use client";

import { BookOpen, CalendarDays, Map, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { notePageView, openSearch } from "@/lib/store";

const ITEMS = [
  { href: "/", label: "Map", icon: Map, match: (p: string) => p === "/" || p.startsWith("/place") },
  { href: "/guides", label: "Guides", icon: BookOpen, match: (p: string) => p.startsWith("/guides") },
  { href: "/weekend", label: "This weekend", short: "Weekend", icon: CalendarDays, match: (p: string) => p.startsWith("/weekend") },
];

function useActive() {
  const path = usePathname() ?? "";
  return (match: (p: string) => boolean) => match(path);
}

export function PageViewTracker() {
  const path = usePathname();
  useEffect(() => {
    notePageView();
  }, [path]);
  return null;
}

export function DesktopNav() {
  const isActive = useActive();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
      {ITEMS.map((it) => {
        const on = isActive(it.match);
        return (
          <Link
            key={it.href}
            href={it.href}
            aria-current={on ? "page" : undefined}
            className={`rounded-full px-3 py-2 text-[14px] font-medium transition-colors duration-150 ${
              on ? "bg-ink text-white" : "text-ink/80 hover:bg-sand"
            }`}
          >
            {it.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function MobileNav() {
  const isActive = useActive();
  const tab = "flex flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium";
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-canvas/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="flex h-16">
        {ITEMS.map((it) => {
          const on = isActive(it.match);
          const Icon = it.icon;
          return (
            <Link key={it.href} href={it.href} aria-current={on ? "page" : undefined} className={`${tab} ${on ? "text-forest" : "text-muted"}`}>
              <span className={`grid h-8 w-14 place-items-center rounded-full transition-colors duration-150 ${on ? "bg-forest/10" : ""}`}>
                <Icon size={20} strokeWidth={on ? 2.4 : 1.8} aria-hidden />
              </span>
              {it.short ?? it.label}
            </Link>
          );
        })}
        <button type="button" onClick={() => openSearch(true)} className={`${tab} text-muted`}>
          <span className="grid h-8 w-14 place-items-center rounded-full">
            <Search size={20} strokeWidth={1.8} aria-hidden />
          </span>
          Search
        </button>
      </div>
    </nav>
  );
}

export function MobileNavFallback() {
  return <div className="fixed inset-x-0 bottom-0 z-40 h-16 border-t border-hairline bg-canvas/95 lg:hidden" aria-hidden />;
}
