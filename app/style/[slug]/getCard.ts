import { cache } from "react";
import { supabasePublic } from "@/lib/supabase/public";
import type { StyleAnswers } from "@/lib/agentStyles";

export type StyleCard = {
  slug: string; first_name: string; city: string; state: string;
  brokerage: string | null; archetype: string; answers: StyleAnswers;
};

// Public columns only (the email column is not readable by the public).
export const getCard = cache(async (slug: string): Promise<StyleCard | null> => {
  if (!/^[a-z0-9-]{3,80}$/.test(slug || "")) return null;
  const { data } = await supabasePublic()
    .from("agent_style_profiles")
    .select("slug, first_name, city, state, brokerage, archetype, answers")
    .eq("slug", slug)
    .maybeSingle();
  return (data as StyleCard | null) || null;
});
