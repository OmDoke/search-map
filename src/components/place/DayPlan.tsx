"use client";

import { dayPlan } from "@/lib/plan";
import { useStore } from "@/lib/store";
import type { PlaceView } from "@/lib/types";

export function DayPlan({ place }: { place: Pick<PlaceView, "lat" | "lng" | "category" | "tags" | "label"> }) {
  const city = useStore((s) => s.city);
  const plan = dayPlan(place, city, place.label);
  return (
    <div>
      {plan.twoDay && (
        <p className="mb-3 rounded-xl bg-sand px-3 py-2 text-[13px]">
          {plan.km} km away — better as a 2-day trip. Here&apos;s a day-one plan.
        </p>
      )}
      <ol className="relative space-y-3 border-l border-hairline pl-4">
        {plan.steps.map((s) => (
          <li key={s.time + s.text} className="relative">
            <span className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-forest" aria-hidden />
            <span className="tabular mr-2 text-[12px] font-semibold text-muted">{s.time}</span>
            <span className="text-[14px]">{s.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
