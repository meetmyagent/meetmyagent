import { createClient } from "@supabase/supabase-js";

// Server-side client with the public anon key and no user session.
// Row level security (see supabase/migrations) decides what it can do.
export function supabasePublic() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false } }
  );
}

export const isEmail = (s?: string | null) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((s || "").trim());
