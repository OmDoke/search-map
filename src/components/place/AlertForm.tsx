"use client";

import { Bell } from "lucide-react";
import { useState } from "react";

export function AlertForm({ slug, name }: { slug: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "busy" | "ok" | "off" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setStatus("busy");
    const res = await fetch("/api/alerts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, email: f.get("email"), threshold: Number(f.get("threshold")), consent: f.get("consent") === "on" }),
    }).catch(() => null);
    setStatus(res?.ok ? "ok" : res?.status === 503 ? "off" : "error");
  }

  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2 rounded-xl border border-hairline bg-surface px-4 text-[14px] font-medium hover:bg-sand"
      >
        <Bell size={16} aria-hidden /> Alert me when it gets busy
      </button>
    );

  if (status === "ok") return <p className="text-[14px] text-success">Done. We&apos;ll email you when {name} crosses your level.</p>;
  if (status === "off") return <p className="text-[14px] text-muted">Alerts aren&apos;t switched on yet. Check back soon.</p>;

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-hairline bg-surface p-4">
      <label className="block text-[13px] font-medium">
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          className="mt-1 block h-11 w-full rounded-xl border border-hairline bg-canvas px-3 text-[15px]"
        />
      </label>
      <label className="block text-[13px] font-medium">
        Tell me when the score goes above
        <select name="threshold" defaultValue="75" className="mt-1 block h-11 w-full rounded-xl border border-hairline bg-canvas px-3">
          <option value="60">60 — getting popular</option>
          <option value="75">75 — high demand</option>
          <option value="85">85 — very crowded</option>
        </select>
      </label>
      <label className="flex items-start gap-2 text-[13px] text-muted">
        <input name="consent" type="checkbox" required className="mt-1" />
        I agree to get alert emails. I can stop them anytime from the link in each email.
      </label>
      <button
        disabled={status === "busy"}
        className="h-11 w-full rounded-xl bg-forest text-[14px] font-medium text-white disabled:opacity-60"
      >
        {status === "busy" ? "Saving…" : "Set alert"}
      </button>
      {status === "error" && <p className="text-[13px] text-danger">Couldn&apos;t save. Please try again.</p>}
    </form>
  );
}
