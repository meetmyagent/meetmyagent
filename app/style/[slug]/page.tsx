import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCard } from "./getCard";
import ShareButtons from "./ShareButtons";
import { ARCHETYPES, traitsFor } from "@/lib/agentStyles";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const card = await getCard(slug);
  if (!card) return { title: "Meet My Agent" };
  const a = ARCHETYPES[card.archetype] || ARCHETYPES.honesty;
  const title = `${card.first_name} is ${a.name} | Meet My Agent`;
  const description = `${a.line} Real estate agent in ${card.city}, ${card.state}. Find an agent who fits how you like to work.`;
  return { title, description, openGraph: { title, description, type: "profile" }, twitter: { card: "summary_large_image", title, description } };
}

export default async function StyleCardPage({ params }: Props) {
  const { slug } = await params;
  const card = await getCard(slug);
  if (!card) notFound();
  const a = ARCHETYPES[card.archetype] || ARCHETYPES.honesty;
  const traits = traitsFor(card.answers);

  return (
    <div className="min-h-screen bg-[#1a1918] flex flex-col">
      <nav className="max-w-2xl mx-auto w-full px-6 py-5">
        <Link href="/" className="text-lg font-medium text-white">meet<span className="text-[#D85A30]">my</span>agent</Link>
      </nav>
      <div className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="max-w-md w-full">
          <section className="bg-white/5 border border-white/10 rounded-2xl p-8 mb-5">
            <p className="text-white/40 text-xs font-medium uppercase tracking-widest mb-3">agent style</p>
            <h1 className="text-3xl sm:text-4xl font-medium text-[#D85A30] mb-2">{a.name}</h1>
            <p className="text-white text-lg mb-5">{a.line}</p>
            <p className="text-white/50 text-sm mb-4">
              {card.first_name} · {card.city}, {card.state}{card.brokerage ? ` · ${card.brokerage}` : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {traits.map(t => (
                <span key={t} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#D85A30]/10 text-[#f4a07a] border border-[#D85A30]/20">{t}</span>
              ))}
            </div>
            <p className="text-white/30 text-xs mt-5">Matched on how I work, not on ad spend.</p>
          </section>
          <ShareButtons title={`I'm ${a.name} on Meet My Agent`} />
          <Link href="/find" className="block w-full text-center mt-4 py-2 text-white/70 text-sm hover:text-white transition-colors">Buying or selling? Find an agent who fits you</Link>
          <Link href="/style" className="block w-full text-center py-2 text-white/40 text-sm hover:text-white/70 transition-colors">Are you an agent? Find your style in 60 seconds</Link>
        </div>
      </div>
    </div>
  );
}
