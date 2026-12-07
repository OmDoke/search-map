"use client";

import { ArrowUpRight, X } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { PlaceView } from "@/lib/types";
import type { Meta } from "../place/PlaceDetail";

const PlaceDetail = dynamic(() => import("../place/PlaceDetail").then((m) => m.PlaceDetail), {
  loading: () => (
    <div className="space-y-3 pt-2" aria-busy="true">
      <div className="skeleton h-10 w-2/3 rounded-xl" />
      <div className="skeleton h-24 rounded-2xl" />
      <div className="skeleton h-40 rounded-2xl" />
    </div>
  ),
});

export function PlaceDrawer({ place, meta, onClose }: { place: PlaceView | null; meta: Meta; onClose: () => void }) {
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const open = place !== null;

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus({ preventScroll: true });
    panel.current?.scrollTo({ top: 0 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, place?.slug, onClose]);

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-ink/30 transition-opacity duration-200 lg:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="false"
        aria-label={place ? `${place.name} details` : "Place details"}
        aria-hidden={!open}
        inert={!open}
        className={`fixed z-50 overflow-y-auto bg-surface shadow-lift transition-transform duration-[250ms] ease-soft
          inset-x-0 bottom-0 max-h-[88vh] rounded-t-[24px]
          lg:inset-x-auto lg:bottom-3 lg:right-3 lg:top-[68px] lg:max-h-none lg:w-[420px] lg:rounded-drawer lg:border lg:border-hairline
          ${open ? "translate-y-0 lg:translate-x-0" : "translate-y-full lg:translate-x-[110%] lg:translate-y-0"}`}
      >
        <div className="sticky top-0 z-10 flex h-14 items-center justify-between bg-surface/95 px-5 backdrop-blur-sm">
          <span className="mx-auto h-1 w-10 rounded-full bg-hairline lg:hidden" aria-hidden />
          {place && (
            <Link
              href={`/place/${place.slug}`}
              className="absolute left-5 hidden items-center gap-1 text-[13px] font-medium text-forest lg:inline-flex"
            >
              Open full page <ArrowUpRight size={14} aria-hidden />
            </Link>
          )}
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 grid h-10 w-10 place-items-center rounded-full hover:bg-sand"
          >
            <X size={18} aria-hidden />
          </button>
        </div>
        <div className="px-5 pb-8 pt-2">{place && <PlaceDetail place={place} meta={meta} />}</div>
      </div>
    </>
  );
}
