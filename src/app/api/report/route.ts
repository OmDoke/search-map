import { getPlace } from "@/lib/data";
import { db, json, limited, userFrom } from "@/lib/server";

const VALUES: Record<string, string[]> = {
  crowd: ["kami", "madhyam", "jast"],
  weather: ["unh", "paus", "dhuke"],
  road: ["clear", "traffic"],
};
const WINDOW_MS = 3 * 3_600_000;
const DAILY_SPAM_LIMIT = 20;

export async function POST(req: Request) {
  const sb = db();
  if (!sb) return json({ error: "Community reports are not enabled" }, 503);
  if (await limited(req, "report")) return json({ error: "Too many requests" }, 429);
  const user = await userFrom(req);
  if (!user) return json({ error: "Login required" }, 401);

  const body = await req.json().catch(() => null);
  const slug = typeof body?.slug === "string" ? body.slug : "";
  const reports: { kind: string; value: string }[] = Array.isArray(body?.reports) ? body.reports : [];
  const valid = reports.filter((r) => VALUES[r?.kind]?.includes(r?.value));
  if (!getPlace(slug) || !valid.some((r) => r.kind === "crowd")) return json({ error: "Invalid report" }, 400);

  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const { count: recent } = await sb
    .from("community_reports")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("place_slug", slug)
    .gte("ts", since);
  if (recent) return json({ error: "Already reported this place recently" }, 429);

  const { count: today } = await sb
    .from("community_reports")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gte("ts", new Date(Date.now() - 86_400_000).toISOString());

  const flagged = (today ?? 0) >= DAILY_SPAM_LIMIT;
  const { error } = await sb
    .from("community_reports")
    .insert(valid.map((r) => ({ user_id: user.id, place_slug: slug, kind: r.kind, value: r.value, flagged })));
  if (error) return json({ error: "Could not save" }, 500);
  return json({ ok: true, points: 10 });
}
