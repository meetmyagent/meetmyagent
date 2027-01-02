import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { supabasePublic, isEmail } from "@/lib/supabase/public";
import { archetypeFor, cleanAnswers, US_STATES } from "@/lib/agentStyles";
import { isInLaunchArea } from "@/lib/launchArea";

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "agent";

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }
  if (body.company) return NextResponse.json({ error: "Bad request" }, { status: 400 }); // honeypot

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const firstName = str(body.firstName, 60);
  const city = str(body.city, 80);
  const state = typeof body.state === "string" && US_STATES.includes(body.state) ? body.state : "";
  const brokerage = str(body.brokerage, 100) || null;
  const email = str(body.email, 254).toLowerCase();
  if (!firstName || !city || !state) return NextResponse.json({ error: "Please add your first name, city and state." }, { status: 400 });
  if (email && !isEmail(email)) return NextResponse.json({ error: "That email looks off." }, { status: 400 });

  const answers = cleanAnswers(body.answers);
  if (!answers.style) return NextResponse.json({ error: "Please answer the quiz first." }, { status: 400 });

  const db = supabasePublic();
  const slug = `${slugify(firstName)}-${slugify(city)}-${randomBytes(2).toString("hex")}`;
  const { error } = await db.from("agent_style_profiles").insert({
    slug, first_name: firstName, city, state, brokerage, email: email || null,
    archetype: archetypeFor(answers), answers,
  });
  if (error) {
    console.error("style insert failed", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }

  // Tell agents outside the launch area how many buyers already wait near them.
  let waiting = 0;
  if (!isInLaunchArea(state, city)) {
    const { data } = await db.rpc("buyer_waitlist_count", { p_state: state, p_city: city });
    waiting = typeof data === "number" ? data : 0;
  }
  return NextResponse.json({ slug, waiting });
}
