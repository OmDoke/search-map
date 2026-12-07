"use client";

import type { SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

export const communityEnabled = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export async function browserClient() {
  if (!communityEnabled) return null;
  if (!client) {
    const { createClient } = await import("@supabase/supabase-js");
    client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  }
  return client;
}
