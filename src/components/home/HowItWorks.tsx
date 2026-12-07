import Link from "next/link";
import { formatDay } from "@/lib/dates";
import { SIGNAL_NAMES, WEIGHTS } from "@/lib/score";
import type { SignalKey, Snapshot } from "@/lib/types";

const STEPS = [
  { n: "01", title: "We listen Mon–Fri", text: "People plan weekend trips during the week. We track how interest in each place grows." },
  { n: "02", title: "We mix the signals", text: "Wikipedia interest, weekend weather, holidays, searches here and reports from visitors." },
  { n: "03", title: "You get one score", text: "0–100 per place. 75+ means high demand — leave early or pick a quieter spot." },
];

export function AccuracyCard({ accuracy }: { accuracy: Snapshot["accuracy"] }) {
  return (
    <div className="rounded-card border border-hairline bg-surface p-5 shadow-soft">
      <div className="flex items-center gap-2">
        <h3 className="font-display text-[24px] leading-tight">How right were we?</h3>
        <span className="rounded-full bg-warning/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#8a6a00]">Beta</span>
      </div>
      {accuracy ? (
        <p className="mt-2 text-[15px]">
          Weekend of {formatDay(accuracy.weekendOf)}: our Friday call matched the weekend trend for{" "}
          <strong className="tabular text-[20px] text-forest">{accuracy.pct}%</strong> of {accuracy.n} places.
        </p>
      ) : (
        <p className="mt-2 text-[14px] text-muted">
          We&apos;re collecting our first full weekend of data. The accuracy check appears after we have a Friday prediction to compare.
        </p>
      )}
    </div>
  );
}

export function HowItWorks({ snapshot }: { snapshot: Snapshot }) {
  return (
    <section aria-labelledby="how" className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div>
        <h2 id="how" className="font-display text-[36px] leading-none">
          How the score works
        </h2>
        <ol className="mt-5 grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-card bg-sand/70 p-5">
              <span className="tabular font-display text-[28px] text-saffron">{s.n}</span>
              <h3 className="mt-1 text-[16px] font-semibold">{s.title}</h3>
              <p className="mt-1 text-[14px] text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
        <div className="mt-4 flex flex-wrap gap-2">
          {(Object.keys(WEIGHTS) as SignalKey[]).map((k) => (
            <span
              key={k}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[12px] ${
                snapshot.sources[k] ? "border-forest/30 bg-surface" : "border-hairline text-muted line-through decoration-muted/50"
              }`}
              title={snapshot.sources[k] ? "Active" : "Not active yet"}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${snapshot.sources[k] ? "bg-success" : "bg-hairline"}`} aria-hidden />
              {SIGNAL_NAMES[k]}
            </span>
          ))}
        </div>
        <Link href="/how-it-works" className="mt-4 inline-block text-[14px] font-medium text-forest underline underline-offset-4">
          Read the full method
        </Link>
      </div>
      <AccuracyCard accuracy={snapshot.accuracy} />
    </section>
  );
}
