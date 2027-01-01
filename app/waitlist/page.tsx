import Link from "next/link";
import type { Metadata } from "next";
import BuyerWaitlistForm from "@/components/BuyerWaitlistForm";
import { LAUNCH_LABEL } from "@/lib/launchArea";

export const metadata: Metadata = {
  title: "Join the waitlist | Meet My Agent",
  description: "Meet My Agent is matching buyers and sellers in Austin first. Join the waitlist for your city.",
};

type SP = Record<string, string | string[] | undefined>;

export default async function WaitlistPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => ((Array.isArray(v) ? v[0] : v) || "").slice(0, 80);
  const state = one(sp.state) === "Other" ? "" : one(sp.state);
  const city = one(sp.city);
  const intent = one(sp.intent);
  const place = city || state;

  return (
    <div className="min-h-screen bg-[#1a1918] flex flex-col">
      <nav className="max-w-2xl mx-auto w-full px-6 py-5">
        <Link href="/" className="text-lg font-medium text-white">
          meet<span className="text-[#D85A30]">my</span>agent
        </Link>
      </nav>
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-md w-full">
          <p className="text-white/40 text-xs font-medium uppercase tracking-widest mb-4">we&apos;re starting in {LAUNCH_LABEL}</p>
          <h1 className="text-2xl sm:text-3xl font-medium text-white mb-3 leading-snug">
            {place ? `We're not in ${place} yet.` : "We're not in your area yet."}
          </h1>
          <p className="text-white/50 text-sm leading-relaxed mb-8">
            We&apos;d rather match you with a handful of agents who really fit than show you whoever is nearby.
            We&apos;re launching in {LAUNCH_LABEL} first. Join the waitlist and we&apos;ll email you the moment agents
            {place ? ` in ${place}` : " near you"} are ready.
          </p>
          <BuyerWaitlistForm state={state} city={city} intent={intent} source="quiz" />
          <p className="text-white/40 text-sm mt-8 text-center">
            Are you an agent{place ? ` in ${place}` : ""}?{" "}
            <Link href="/style" className="text-[#D85A30] hover:underline">Find your agent style</Link> and claim a founding spot.
          </p>
        </div>
      </div>
    </div>
  );
}
