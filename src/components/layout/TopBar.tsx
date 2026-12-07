import Link from "next/link";
import { Suspense } from "react";
import { DesktopNav } from "./NavLinks";
import { searchDocs } from "@/lib/data";
import { CommandSearch } from "../search/CommandSearch";
import { TopBarControls } from "./TopBarControls";

export function TopBar() {
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-hairline bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1280px] items-center gap-3 px-4">
        <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Weekend Map home">
          <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-forest" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-saffron" />
          </span>
          <span className="hidden font-display text-[22px] leading-none sm:inline">Weekend Map</span>
        </Link>
        <CommandSearch docs={searchDocs} />
        <Suspense fallback={null}>
          <DesktopNav />
        </Suspense>
        <TopBarControls />
      </div>
    </header>
  );
}
