"use client";

import { Search } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import type { SearchDoc } from "@/lib/search";
import { openSearch, useStore } from "@/lib/store";

const loadDialog = () => import("./SearchDialog");
const SearchDialog = dynamic(loadDialog, { ssr: false });

export function CommandSearch({ docs }: { docs: SearchDoc[] }) {
  const open = useStore((s) => s.searchOpen);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        openSearch(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => openSearch(true)}
        onPointerEnter={loadDialog}
        onFocus={loadDialog}
        className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-left text-[14px] text-muted shadow-soft transition-shadow duration-150 hover:shadow-lift sm:max-w-md"
      >
        <Search size={16} aria-hidden className="shrink-0" />
        <span className="truncate">Search Lonavala, forts, beaches…</span>
        <kbd className="ml-auto hidden rounded-md border border-hairline px-1.5 text-[11px] sm:inline">⌘K</kbd>
      </button>
      {open && <SearchDialog docs={docs} />}
    </>
  );
}
