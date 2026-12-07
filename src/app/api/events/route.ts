import { getPlace } from "@/lib/data";
import { db, limited } from "@/lib/server";

export async function POST(req: Request) {
  const sb = db();
  if (!sb || (await limited(req, "events"))) return new Response(null, { status: 204 });
  const body = await req.json().catch(() => null);
  const q = typeof body?.q === "string" ? body.q.slice(0, 80) : "";
  const slug = typeof body?.slug === "string" && getPlace(body.slug) ? body.slug : null;
  await sb.from("search_events").insert({ query: q, place_slug: slug, clicked: body?.clicked === true });
  return new Response(null, { status: 204 });
}
