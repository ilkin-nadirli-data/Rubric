"use client";

import { createClient, SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null | undefined;

function cleanPublicEnv(val: string | undefined): string | null {
  if (!val) return null;
  const trimmed = val.trim().replace(/^['"]|['"]$/g, "").trim();
  if (
    !trimmed ||
    trimmed.includes("your-project") ||
    trimmed.includes("your_supabase") ||
    trimmed.includes("replace-with")
  ) {
    return null;
  }
  return trimmed;
}

export function isSupabaseClientConfigured(): boolean {
  const url = cleanPublicEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanPublicEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  return Boolean(url && anonKey && url.startsWith("http"));
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (browserClient !== undefined) {
    return browserClient;
  }

  const url = cleanPublicEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const anonKey = cleanPublicEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

  if (!url || !anonKey || !url.startsWith("http")) {
    browserClient = null;
    return null;
  }

  browserClient = createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });

  return browserClient;
}
