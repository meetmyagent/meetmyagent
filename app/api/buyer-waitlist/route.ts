import { NextRequest, NextResponse } from "next/server";
import { supabasePublic, isEmail } from "@/lib/supabase/public";

// Buyers and sellers outside the launch area join this list.
// (The founding agent signup stays in /api/waitlist.)
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Bad request" }, { status: 400 }); }

  // Honeypot: real people never fill the hidden "company" field.
  if (body.company) return NextResponse.json({ ok: true });

  const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const email = str(body.email, 254).toLowerCase();
  const state = str(body.state, 40);
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  if (state.length < 2) return NextResponse.json({ error: "Please pick a state." }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "Please tick the box so we can email you." }, { status: 400 });

  const { error } = await supabasePublic().from("buyer_waitlist").insert({
    email,
    state,
    first_name: str(body.firstName, 60) || null,
    city: str(body.city, 80) || null,
    intent: str(body.intent, 80) || null,
    consent: true,
    source: str(body.source, 40) || "quiz",
  });
  // 23505 = already on the list for this area; treat as success.
  if (error && error.code !== "23505") {
    console.error("buyer waitlist insert failed", error);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
