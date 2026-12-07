"use client";

import { useState } from "react";
import { browserClient, communityEnabled } from "@/lib/supabase-browser";

export function DeleteMyData() {
  const [msg, setMsg] = useState("");
  if (!communityEnabled) return null;

  async function run() {
    const sb = await browserClient();
    const session = (await sb?.auth.getSession())?.data.session;
    if (!session) return setMsg("You're not logged in on this device. Log in through a report first, or email us.");
    if (!confirm("Delete your account and all your reports? This can't be undone.")) return;
    const res = await fetch("/api/account", { method: "DELETE", headers: { Authorization: `Bearer ${session.access_token}` } });
    if (res.ok) {
      await sb?.auth.signOut();
      setMsg("Deleted. Your account and reports are gone.");
    } else setMsg("Couldn't delete right now. Please try again.");
  }

  return (
    <div className="mt-4">
      <button type="button" onClick={run} className="h-11 rounded-xl border border-danger/40 px-4 text-[14px] font-medium text-danger hover:bg-danger/5">
        Delete my data
      </button>
      {msg && <p className="text-[14px]">{msg}</p>}
    </div>
  );
}
