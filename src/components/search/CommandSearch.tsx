"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CATEGORY_LABEL } from "@/lib/labels";
import type { SearchDoc } from "@/lib/search";
import { getState, logEvent, openSearch, selectPlace, useStore } from "@/lib/store";

type Engine = typeof import("@/lib/search");
type Index = ReturnType<Engine["buildIndex"]>;

const INTENTS = ["forts near pune", "beaches near mumbai", "waterfalls", "temples near nashik", "trek"];

function readRecent(): string[] {
  try {
    return typeof window === "undefined" ? [] : JSON.parse(localStorage.getItem("sm-recent") ?? "[]");
  } catch {
    return [];
  }
}

function Highlight({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-saffron/20 text-ink">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

export function CommandSearch({ docs }: { docs: SearchDoc[] }) {
  const open = useStore((s) => s.searchOpen);
  const city = useStore((s) => s.city);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [active, setActive] = useState(0);
  const [engine, setEngine] = useState<{ mod: Engine; index: Index } | null>(null);
  const [recent, setRecent] = useState<string[]>(readRecent);
  const input = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    import("@/lib/search").then((mod) => setEngine((e) => e ?? { mod, index: mod.buildIndex(docs) }));
  }, [docs]);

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

  useEffect(() => {
    if (!open) return;
    load();
    requestAnimationFrame(() => input.current?.focus());
  }, [open, load]);

  useEffect(() => {
    const t = setTimeout(() => setDq(q), 100);
    return () => clearTimeout(t);
  }, [q]);

  const popular = useMemo(() => [...docs].sort((a, b) => b.score - a.score).slice(0, 5), [docs]);
  const results = useMemo(() => {
    if (!dq.trim()) return popular;
    if (!engine) return [];
    return engine.mod.search(engine.index, docs, dq, city);
  }, [dq, engine, docs, city, popular]);
  const empty = dq.trim() !== "" && engine !== null && results.length === 0;
  const list = empty ? popular.slice(0, 3) : results;

  function close() {
    openSearch(false);
    setQ("");
    setDq("");
    setActive(0);
  }

  function choose(d: SearchDoc) {
    logEvent({ q: dq.slice(0, 80), slug: d.slug, clicked: true });
    if (dq.trim()) {
      const next = [dq.trim(), ...recent.filter((r) => r !== dq.trim())].slice(0, 5);
      setRecent(next);
      try {
        localStorage.setItem("sm-recent", JSON.stringify(next));
      } catch {}
    }
    close();
    if (getState().onHome) selectPlace(d.slug);
    else router.push(`/place/${d.slug}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => openSearch(true)}
        onPointerEnter={load}
        onFocus={load}
        className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-hairline bg-surface px-4 text-left text-[14px] text-muted shadow-soft transition-shadow duration-150 hover:shadow-lift sm:max-w-md"
      >
        <Search size={16} aria-hidden className="shrink-0" />
        <span className="truncate">Search Lonavala, forts, beaches…</span>
        <kbd className="ml-auto hidden rounded-md border border-hairline px-1.5 text-[11px] sm:inline">⌘K</kbd>
      </button>

      {open && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-ink/30 p-3 pt-[10vh]" onClick={close}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search places"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[640px] overflow-hidden rounded-card border border-hairline bg-surface shadow-lift"
          >
            <div className="flex items-center gap-3 border-b border-hairline px-4">
              <Search size={18} aria-hidden className="text-muted" />
              <input
                ref={input}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(0);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") close();
                  else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, list.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  } else if (e.key === "Enter" && list[active]) choose(list[active]);
                }}
                placeholder="Place, forts, beaches, लोणावळा…"
                className="h-14 flex-1 bg-transparent text-[16px] outline-none"
                role="combobox"
                aria-expanded="true"
                aria-controls="search-results"
                aria-activedescendant={list[active] ? `r-${list[active].slug}` : undefined}
              />
              <button type="button" onClick={close} aria-label="Close search" className="grid h-9 w-9 place-items-center rounded-full hover:bg-sand">
                <X size={16} aria-hidden />
              </button>
            </div>

            {!dq.trim() && (
              <div className="flex flex-wrap gap-2 px-4 pt-3">
                {[...new Set([...recent, ...INTENTS])].slice(0, 6).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setQ(s)}
                    className="h-8 rounded-full bg-sand px-3 text-[13px] hover:bg-hairline"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <p className="px-4 pb-1 pt-3 text-[12px] font-semibold uppercase tracking-wide text-muted">
              {!dq.trim() ? "Popular this weekend" : empty ? "No match — try nearby" : "Results"}
            </p>
            <ul id="search-results" role="listbox" className="max-h-[50vh] overflow-y-auto px-2 pb-2">
              {list.map((d, i) => (
                <li
                  key={d.slug}
                  id={`r-${d.slug}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(d)}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${i === active ? "bg-sand" : ""}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-medium">
                      <Highlight text={d.name} q={dq.trim()} />
                      <span className="deva ml-2 text-[13px] font-normal text-muted" lang="mr">
                        {d.mr}
                      </span>
                    </span>
                    <span className="text-[12px] text-muted">
                      {CATEGORY_LABEL[d.category]} · {d.district}
                    </span>
                  </span>
                  <span className="tabular rounded-full bg-canvas px-2 py-0.5 text-[12px] font-semibold">{d.score}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </>
  );
}
