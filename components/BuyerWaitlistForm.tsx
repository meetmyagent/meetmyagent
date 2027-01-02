"use client";

import { useState } from "react";
import { US_STATES } from "@/lib/agentStyles";

const inputClass =
  "w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-[#D85A30] text-sm";

// Buyer/seller waitlist for areas we don't serve yet.
// Also usable as the empty state on /find/results.
export default function BuyerWaitlistForm({
  state = "",
  city = "",
  intent = "",
  source = "quiz",
}: { state?: string; city?: string; intent?: string; source?: string }) {
  const [f, setF] = useState({ firstName: "", email: "", state: US_STATES.includes(state) ? state : "", city, consent: false, company: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim());
  const ready = emailOk && !!f.state && f.consent && status !== "sending";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!ready) return;
    setStatus("sending");
    setErr("");
    try {
      const res = await fetch("/api/buyer-waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, intent, source }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setStatus("done");
      else { setStatus("idle"); setErr(data.error || "Something went wrong. Please try again."); }
    } catch {
      setStatus("idle");
      setErr("Something went wrong. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
        <p className="text-white font-medium text-lg mb-1">You&apos;re on the list.</p>
        <p className="text-white/50 text-sm">We&apos;ll email you once agents in {f.city || f.state} are on Meet My Agent. Know a great agent there? Send them our way.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 relative">
      <input className={inputClass} placeholder="First name (optional)" value={f.firstName} onChange={e => setF({ ...f, firstName: e.target.value })} autoComplete="given-name" />
      <input className={inputClass} placeholder="Email address" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" required />
      <select className={inputClass + " cursor-pointer"} value={f.state} onChange={e => setF({ ...f, state: e.target.value })} required>
        <option value="" disabled style={{ background: "#1a1918" }}>Select a state...</option>
        {US_STATES.map(s => <option key={s} value={s} style={{ background: "#1a1918", color: "white" }}>{s}</option>)}
      </select>
      <input className={inputClass} placeholder="City (optional)" value={f.city} onChange={e => setF({ ...f, city: e.target.value })} autoComplete="address-level2" />
      {/* honeypot, hidden from people */}
      <input type="text" name="company" value={f.company} onChange={e => setF({ ...f, company: e.target.value })} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
      <label className="flex gap-3 items-start text-white/50 text-sm cursor-pointer">
        <input type="checkbox" checked={f.consent} onChange={e => setF({ ...f, consent: e.target.checked })} className="mt-1" />
        Email me when Meet My Agent has agents in my area. No spam, unsubscribe anytime.
      </label>
      {err && <p className="text-red-400 text-xs">{err}</p>}
      <button type="submit" disabled={!ready} className="w-full py-3.5 rounded-xl bg-[#D85A30] hover:bg-[#993C1D] disabled:opacity-50 text-white font-medium text-sm transition-colors">
        {status === "sending" ? "Saving..." : "Join the waitlist"}
      </button>
    </form>
  );
}
