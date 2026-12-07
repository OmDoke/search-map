import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Crowd } from "../src/lib/types";

export function client(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
}

const DAY = 86_400_000;
const MIN_OWN_CLICKS = 50;

export async function ownGrowth(db: SupabaseClient, now: Date) {
  const { data, error } = await db
    .from("search_events")
    .select("place_slug, ts")
    .eq("clicked", true)
    .gte("ts", new Date(now.getTime() - 14 * DAY).toISOString());
  if (error || !data || data.length < MIN_OWN_CLICKS) return null;
  const cut = now.getTime() - 7 * DAY;
  const counts: Record<string, { cur: number; prev: number }> = {};
  for (const e of data) {
    if (!e.place_slug) continue;
    const c = (counts[e.place_slug] ??= { cur: 0, prev: 0 });
    if (Date.parse(e.ts) >= cut) c.cur++;
    else c.prev++;
  }
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, (v.cur + 1) / (v.prev + 1)]));
}

export async function communityPulse(db: SupabaseClient, now: Date) {
  const { data, error } = await db
    .from("community_reports")
    .select("place_slug, value")
    .eq("kind", "crowd")
    .eq("flagged", false)
    .gte("ts", new Date(now.getTime() - DAY).toISOString());
  if (error || !data) return null;
  const by: Record<string, Crowd[]> = {};
  for (const r of data) (by[r.place_slug] ??= []).push(r.value as Crowd);
  const order: Crowd[] = ["kami", "madhyam", "jast"];
  return Object.fromEntries(
    Object.entries(by).map(([slug, vals]) => {
      const tally = order.map((c) => vals.filter((v) => v === c).length);
      return [slug, { count: vals.length, crowd: order[tally.indexOf(Math.max(...tally))] }];
    }),
  );
}

export async function sendAlerts(db: SupabaseClient, scores: Record<string, { name: string; score: number }>, site: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.ALERT_FROM_EMAIL;
  if (!key || !from) return 0;
  const { data } = await db.from("alerts").select("id, email, place_slug, threshold, token, last_sent_at");
  let sent = 0;
  for (const a of data ?? []) {
    const p = scores[a.place_slug];
    if (!p || p.score < a.threshold) continue;
    if (a.last_sent_at && Date.now() - Date.parse(a.last_sent_at) < 3 * DAY) continue;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: a.email,
        subject: `${p.name} is at ${p.score} this weekend`,
        text: `${p.name} crossed your alert (${a.threshold}). Weekend Score: ${p.score} (estimated).\n\n${site}/place/${a.place_slug}\n\nStop these alerts: ${site}/api/alerts?token=${a.token}`,
      }),
    });
    if (res.ok) {
      sent++;
      await db.from("alerts").update({ last_sent_at: new Date().toISOString() }).eq("id", a.id);
    }
  }
  return sent;
}
