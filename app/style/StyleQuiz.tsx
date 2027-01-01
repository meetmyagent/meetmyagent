"use client";

import Link from "next/link";
import { useState } from "react";
import { AGENT_QUESTIONS, US_STATES, type StyleAnswers } from "@/lib/agentStyles";

const inputClass =
  "w-full px-4 py-3 rounded-xl bg-white/10 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-[#D85A30] text-sm";

export default function StyleQuiz() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<StyleAnswers>({ bestWith: [] });
  const [f, setF] = useState({ firstName: "", city: "", state: "", brokerage: "", email: "", company: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ slug: string; waiting: number } | null>(null);
  const total = AGENT_QUESTIONS.length + 1;
  const q = AGENT_QUESTIONS[step];
  const progress = (step / total) * 100;

  function pick(value: string) {
    if (!q.multi) return setAnswers({ ...answers, [q.key]: value });
    const cur = answers.bestWith || [];
    const next = cur.includes(value) ? cur.filter(v => v !== value) : cur.length < (q.max || 3) ? [...cur, value] : cur;
    setAnswers({ ...answers, bestWith: next });
  }
  const isOn = (value: string) => (q.multi ? (answers.bestWith || []).includes(value) : answers[q.key] === value);
  const answered = q && (q.multi ? (answers.bestWith || []).length > 0 : !!answers[q.key]);
  const emailOk = !f.email || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim());
  const detailsReady = !!f.firstName.trim() && !!f.city.trim() && !!f.state && emailOk && status !== "sending";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!detailsReady) return;
    setStatus("sending");
    setErr("");
    try {
      const res = await fetch("/api/style", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, answers }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { setResult(data); setStatus("done"); }
      else { setStatus("idle"); setErr(data.error || "Something went wrong. Please try again."); }
    } catch {
      setStatus("idle");
      setErr("Something went wrong. Please try again.");
    }
  }

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-[#1a1918] flex flex-col">
      <nav className="max-w-2xl mx-auto w-full px-6 py-5 flex items-center justify-between">
        <Link href="/" className="text-lg font-medium text-white">meet<span className="text-[#D85A30]">my</span>agent</Link>
        {status !== "done" && <span className="text-white/30 text-sm">{Math.min(step + 1, total)} of {total}</span>}
      </nav>
      {status !== "done" && (
        <div className="w-full bg-white/10 h-1">
          <div className="bg-[#D85A30] h-1 transition-all duration-500" style={{ width: progress + "%" }} />
        </div>
      )}
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-xl w-full">{children}</div>
      </div>
    </div>
  );

  if (status === "done" && result) {
    return shell(
      <>
        <p className="text-white/40 text-xs font-medium uppercase tracking-widest mb-4">your style card is ready</p>
        <h1 className="text-xl sm:text-3xl font-medium text-white mb-4 leading-snug">Share it where your clients already follow you.</h1>
        {result.waiting >= 3 && (
          <p className="text-white/70 text-sm mb-6">{result.waiting} buyers near {f.city} are already waiting for an agent on Meet My Agent.</p>
        )}
        <Link href={`/style/${result.slug}`} className="block w-full text-center py-3.5 rounded-xl bg-white text-[#1a1918] font-medium text-sm hover:bg-white/90 transition-colors mt-4">See my style card</Link>
        <Link href="/#join" className="block w-full text-center mt-3 py-2 text-white/50 text-sm hover:text-white transition-colors">Claim my free founding agent profile</Link>
      </>
    );
  }

  if (q) {
    return shell(
      <>
        <p className="text-white/40 text-xs font-medium uppercase tracking-widest mb-4">{q.hint}</p>
        <h1 className="text-xl sm:text-3xl font-medium text-white mb-6 leading-snug">{q.title}</h1>
        <div className="flex flex-col gap-3 mb-8">
          {q.options.map(o => {
            const on = isOn(o.value);
            return (
              <button key={o.value} type="button" onClick={() => pick(o.value)} aria-pressed={on}
                className={"w-full text-left px-5 py-4 rounded-xl border text-sm leading-relaxed transition-all " + (on ? "bg-[#D85A30] border-[#D85A30] text-white font-medium" : "bg-white/5 border-white/10 text-white/70 hover:border-white/30 hover:text-white")}>
                {q.multi && on ? "✓ " : ""}{o.label}
              </button>
            );
          })}
        </div>
        <button type="button" disabled={!answered} onClick={() => setStep(step + 1)}
          className="w-full py-3.5 rounded-xl bg-white text-[#1a1918] font-medium text-sm disabled:opacity-30 hover:bg-white/90 transition-colors">
          next question
        </button>
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="w-full mt-3 py-2 text-white/30 text-sm hover:text-white/50 transition-colors">back</button>
        )}
      </>
    );
  }

  return shell(
    <form onSubmit={submit} noValidate className="flex flex-col gap-3 relative">
      <p className="text-white/40 text-xs font-medium uppercase tracking-widest mb-1">last step</p>
      <h1 className="text-xl sm:text-3xl font-medium text-white mb-3 leading-snug">Where should your card say you work?</h1>
      <input className={inputClass} placeholder="First name" value={f.firstName} onChange={e => setF({ ...f, firstName: e.target.value })} autoComplete="given-name" />
      <input className={inputClass} placeholder="City (e.g. Austin)" value={f.city} onChange={e => setF({ ...f, city: e.target.value })} />
      <select className={inputClass + " cursor-pointer"} value={f.state} onChange={e => setF({ ...f, state: e.target.value })}>
        <option value="" disabled style={{ background: "#1a1918" }}>Select a state...</option>
        {US_STATES.map(s => <option key={s} value={s} style={{ background: "#1a1918", color: "white" }}>{s}</option>)}
      </select>
      <input className={inputClass} placeholder="Brokerage (optional, shown on your card)" value={f.brokerage} onChange={e => setF({ ...f, brokerage: e.target.value })} />
      <input className={inputClass} placeholder="Email (optional, never shown)" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} autoComplete="email" />
      <input type="text" value={f.company} onChange={e => setF({ ...f, company: e.target.value })} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] w-px h-px opacity-0" />
      <p className="text-white/40 text-xs">Your card shows your first name, city, brokerage and quiz answers. Anyone with the link can see it.</p>
      {err && <p className="text-red-400 text-xs">{err}</p>}
      <button type="submit" disabled={!detailsReady} className="w-full py-3.5 rounded-xl bg-white text-[#1a1918] font-medium text-sm disabled:opacity-30 hover:bg-white/90 transition-colors">
        {status === "sending" ? "Making your card..." : "Make my style card"}
      </button>
      <button type="button" onClick={() => setStep(step - 1)} className="w-full py-2 text-white/30 text-sm hover:text-white/50 transition-colors">back</button>
    </form>
  );
}
