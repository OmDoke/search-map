"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORY_LABEL } from "@/lib/labels";
import { buildIndex, search, type SearchDoc } from "@/lib/search";
import { getState, logEvent, openSearch, selectPlace, useStore } from "@/lib/store";

const INTENTS = ["forts near pune", "beaches near mumbai", "waterfalls", "temples near nashik", "trek"];

function readRecent(): string[] {
  try {
    return JSON.parse(localStorage.getItem("sm-recent") ?? "[]");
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

export default function SearchDialog({ docs }: { docs: SearchDoc[] }) {
  const city = useStore((s) => s.city);
  const router = useRouter();
  const [q, setQ] = useState("");
  const [dq, setDq] = useState("");
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<string[]>(readRecent);
  const input = useRef<HTMLInputElement>(null);
  const index = useMemo(() => buildIndex(docs), [docs]);

  useEffect(() => {
    input.current?.focus();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDq(q), 100);
    return () => clearTimeout(t);
  }, [q]);

  const popular = useMemo(() => [...docs].sort((a, b) => b.score - a.score).slice(0, 5), [docs]);
  const results = useMemo(() => (dq.trim() ? search(index, docs, dq, city) : popular), [dq, index, docs, city, popular]);
  const empty = dq.trim() !== "" && results.length === 0;
  const list = empty ? popular.slice(0, 3) : results;
  const close = () => openSearch(false);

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
              <button key={s} type="button" onClick={() => setQ(s)} className="h-8 rounded-full bg-sand px-3 text-[13px] hover:bg-hairline">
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
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 ${i === active ? "bg-sand" : ""}`}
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
  );
}
