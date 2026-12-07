import { db, json, userFrom } from "@/lib/server";

export async function DELETE(req: Request) {
  const sb = db();
  const user = await userFrom(req);
  if (!sb || !user) return json({ error: "Login required" }, 401);
  await sb.from("community_reports").delete().eq("user_id", user.id);
  const { error } = await sb.auth.admin.deleteUser(user.id);
  if (error) return json({ error: "Could not delete" }, 500);
  return json({ ok: true });
}
