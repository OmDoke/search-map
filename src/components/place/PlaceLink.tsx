"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { getState, selectPlace } from "@/lib/store";

export function PlaceLink({ slug, className, children }: { slug: string; className?: string; children: ReactNode }) {
  return (
    <Link
      href={`/place/${slug}`}
      prefetch={false}
      className={className}
      onClick={(e) => {
        if (!getState().onHome || e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        selectPlace(slug);
      }}
    >
      {children}
    </Link>
  );
}
