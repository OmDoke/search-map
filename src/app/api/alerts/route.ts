import { getPlace } from "@/lib/data";
import { db, json, limited } from "@/lib/server";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const sb = db();
  if (!sb) return json({ error: "Alerts are not enabled" }, 503);
  if (await limited(req, "alerts")) return json({ error: "Too many requests" }, 429);
  const body = await req.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const threshold = Number(body?.threshold);
  if (!EMAIL.test(email) || !getPlace(body?.slug) || !(threshold >= 50 && threshold <= 95) || body?.consent !== true) {
    return json({ error: "Invalid alert" }, 400);
  }
  const { error } = await sb
    .from("alerts")
    .upsert({ email, place_slug: body.slug, threshold }, { onConflict: "email,place_slug" });
  if (error) return json({ error: "Could not save" }, 500);
  return json({ ok: true });
}

export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token");
  const sb = db();
  if (!sb || !token || !/^[0-9a-f-]{36}$/i.test(token)) return new Response("Invalid link", { status: 400 });
  await sb.from("alerts").delete().eq("token", token);
  return new Response("Alert removed. You won't get these emails any more.", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
