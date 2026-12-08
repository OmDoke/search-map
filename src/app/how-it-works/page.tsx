import type { Metadata } from "next";
import { AccuracyCard } from "@/components/home/HowItWorks";
import { snapshot } from "@/lib/data";
import { MIN_COMMUNITY_REPORTS, SIGNAL_NAMES, WEIGHTS } from "@/lib/score";
import type { SignalKey } from "@/lib/types";

export const metadata: Metadata = {
  title: "How the score works",
  description: "The Weekend Score method: which signals we use, how they are weighted, and what 'Estimated' means.",
};

const DETAIL: Record<SignalKey, string> = {
  wiki: "Daily page views on English, Marathi and Hindi Wikipedia for each place. We compare the last 7 days with the 7 before, and mix in how popular the place is overall.",
  own: "Anonymous clicks on places in this site's search. It switches on once there is enough traffic.",
  trends: "Google search interest in Maharashtra, refreshed weekly (every Thursday). Optional — when it isn't available, the other signals carry the score.",
  weather: "Weekend forecast from Open-Meteo. Rain and heat lower the score; beaches are hit harder by rain.",
  holiday: "Maharashtra holiday calendar. A Friday or Monday holiday (long weekend) pushes demand up everywhere.",
  community: `Crowd reports from visitors in the last 24 hours. Counts only after ${MIN_COMMUNITY_REPORTS} reports for a place.`,
};

export default function HowItWorksPage() {
  return (
    <div className="max-w-3xl py-10">
      <h1 className="font-display text-[48px] leading-[1.02]">How the Weekend Score works</h1>
      <p className="mt-4 text-[16px] text-muted">
        Weekend trips are planned between Monday and Friday. What people look up during the week is an early sign of where they go on
        Saturday. We turn several free, public signals into one score from 0 to 100 for each place.
      </p>

      <h2 className="mt-10 font-display text-[30px]">The signals</h2>
      <ul className="mt-4 space-y-3">
        {(Object.keys(WEIGHTS) as SignalKey[]).map((k) => (
          <li key={k} className="rounded-card border border-hairline bg-surface p-5">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-[16px] font-semibold">{SIGNAL_NAMES[k]}</h3>
              <span className="tabular text-[13px] text-muted">
                {Math.round(WEIGHTS[k] * 100)}% · {snapshot.sources[k] ? "active" : "not active yet"}
              </span>
            </div>
            <p className="mt-1 text-[14px] text-muted">{DETAIL[k]}</p>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 font-display text-[30px]">When a signal is missing</h2>
      <p className="mt-3 text-[15px]">
        The weights of the remaining signals are scaled up so they still add to 100%. That&apos;s why each place shows
        &ldquo;Based on N signals&rdquo;.
      </p>

      <h2 className="mt-10 font-display text-[30px]">Labels</h2>
      <p className="mt-3 text-[15px]">
        <strong>75+</strong> high demand · <strong>50–74</strong> medium · <strong>below 50</strong> low.
      </p>

      <h2 className="mt-10 font-display text-[30px]">Why &ldquo;Estimated&rdquo;?</h2>
      <p className="mt-3 text-[15px]">
        Real visitor counts for these places are not public. We never show a made-up exact number. Exact counts will only appear
        when they come from this site&apos;s own data.
      </p>

      <div className="mt-10">
        <AccuracyCard accuracy={snapshot.accuracy} />
      </div>
    </div>
  );
}
