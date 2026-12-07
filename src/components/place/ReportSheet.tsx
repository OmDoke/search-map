"use client";

import { Flag } from "lucide-react";
import { useState } from "react";
import { browserClient, communityEnabled } from "@/lib/supabase-browser";

const GROUPS = [
  { kind: "crowd", label: "Crowd", mr: "गर्दी", options: [["kami", "Low", "कमी"], ["madhyam", "Medium", "मध्यम"], ["jast", "High", "जास्त"]] },
  { kind: "weather", label: "Weather", mr: "हवामान", options: [["unh", "Sunny", "ऊन"], ["paus", "Rain", "पाऊस"], ["dhuke", "Fog", "धुके"]] },
  { kind: "road", label: "Road", mr: "रस्ता", options: [["clear", "Clear", "मोकळा"], ["traffic", "Traffic", "ट्रॅफिक"]] },
] as const;

type Step = "closed" | "pick" | "email" | "otp" | "busy" | "done" | "error";

const chip = (on: boolean) =>
  `h-10 rounded-full border px-4 text-[14px] transition-colors duration-150 ${
    on ? "border-forest bg-forest text-white" : "border-hairline bg-surface hover:bg-sand"
  }`;

export function ReportSheet({ slug, name }: { slug: string; name: string }) {
  const [step, setStep] = useState<Step>("closed");
  const [picks, setPicks] = useState<Record<string, string>>({});
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");

  if (!communityEnabled)
    return (
      <p className="inline-flex items-center gap-2 text-[13px] text-muted">
        <Flag size={14} aria-hidden /> Community reports open soon. Be the first local guide at {name}.
      </p>
    );

  async function send(token: string) {
    setStep("busy");
    const res = await fetch("/api/report", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ slug, reports: Object.entries(picks).map(([kind, value]) => ({ kind, value })) }),
    }).catch(() => null);
    if (res?.ok) return setStep("done");
    setMsg(res?.status === 429 ? "You already reported this place in the last 3 hours." : "Couldn't send. Try again.");
    setStep("error");
  }

  async function start() {
    const sb = await browserClient();
    const { data } = (await sb?.auth.getSession()) ?? { data: { session: null } };
    if (data.session) return send(data.session.access_token);
    setStep("email");
  }

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    const sb = await browserClient();
    const { error } = (await sb?.auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } })) ?? {};
    if (error) {
      setMsg(error.message);
      return setStep("error");
    }
    setStep("otp");
  }

  async function verify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "");
    const sb = await browserClient();
    const { data, error } =
      (await sb?.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" })) ?? {};
    if (error || !data?.session) {
      setMsg(error?.message ?? "Wrong code");
      return setStep("error");
    }
    send(data.session.access_token);
  }

  if (step === "closed")
    return (
      <button
        type="button"
        onClick={() => setStep("pick")}
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-hairline bg-surface px-4 text-[14px] font-medium hover:bg-sand"
      >
        <Flag size={16} aria-hidden /> I&apos;m here — report
      </button>
    );

  if (step === "done") return <p className="text-[14px] text-success">Thanks! +10 points. Your report counts in the next update.</p>;

  return (
    <div className="space-y-4 rounded-2xl border border-hairline bg-surface p-4">
      {step === "pick" &&
        GROUPS.map((g) => (
          <fieldset key={g.kind}>
            <legend className="mb-2 text-[13px] font-medium">
              <span className="en-only">{g.label}</span>
              <span className="mr-only deva">{g.mr}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {g.options.map(([v, l, m]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={picks[g.kind] === v}
                  className={chip(picks[g.kind] === v)}
                  onClick={() => setPicks((p) => ({ ...p, [g.kind]: v }))}
                >
                  <span className="en-only">{l}</span>
                  <span className="mr-only deva">{m}</span>
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      {step === "pick" && (
        <button
          type="button"
          disabled={!picks.crowd}
          onClick={start}
          className="h-11 w-full rounded-xl bg-forest text-[14px] font-medium text-white disabled:opacity-50"
        >
          Send report
        </button>
      )}
      {step === "email" && (
        <form onSubmit={sendOtp} className="space-y-3">
          <label className="block text-[13px] font-medium">
            Email (we send a one-time code)
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              autoComplete="email"
              required
              className="mt-1 block h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-[15px]"
            />
          </label>
          <p className="text-[12px] text-muted">Used only to stop fake reports. See our privacy page.</p>
          <button className="h-11 w-full rounded-xl bg-forest text-[14px] font-medium text-white">Send code</button>
        </form>
      )}
      {step === "otp" && (
        <form onSubmit={verify} className="space-y-3">
          <label className="block text-[13px] font-medium">
            Enter the code from your email
            <input
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              pattern="[0-9]{6,10}"
              className="tabular mt-1 block h-11 w-full rounded-xl border border-hairline bg-canvas px-3 tracking-[0.3em]"
            />
          </label>
          <button className="h-11 w-full rounded-xl bg-forest text-[14px] font-medium text-white">Verify &amp; send</button>
        </form>
      )}
      {step === "busy" && <p className="text-[14px] text-muted">Sending…</p>}
      {step === "error" && (
        <div className="space-y-2">
          <p className="text-[14px] text-danger">{msg}</p>
          <button type="button" className="text-[14px] font-medium text-forest underline" onClick={() => setStep("pick")}>
            Start again
          </button>
        </div>
      )}
    </div>
  );
}
