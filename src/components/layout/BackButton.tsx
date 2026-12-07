"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { canGoBack } from "@/lib/store";

export function BackButton({ fallback, label = "Back" }: { fallback: string; label?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => (canGoBack() ? router.back() : router.push(fallback))}
      className="inline-flex h-10 items-center gap-2 rounded-full border border-hairline bg-surface pl-3 pr-4 text-[14px] font-medium shadow-soft transition-colors duration-150 hover:bg-sand"
    >
      <ArrowLeft size={16} aria-hidden />
      {label}
    </button>
  );
}
