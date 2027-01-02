import { ImageResponse } from "next/og";
import { getCard } from "./getCard";
import { ARCHETYPES } from "@/lib/agentStyles";

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Meet My Agent style card';

// The picture people see when the card link is posted on Facebook, LinkedIn, X or in a text.
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = await getCard(slug);
  const a = card ? ARCHETYPES[card.archetype] || ARCHETYPES.honesty : { name: 'What is your agent style?', line: 'Find out in 60 seconds.' };
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#1a1918', color: '#ffffff', padding: 72, fontFamily: 'sans-serif' }}>
        <div style={{ display: 'flex', fontSize: 34 }}>meet<span style={{ color: '#D85A30' }}>my</span>agent</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 28, color: '#9f9e99', letterSpacing: 4, textTransform: 'uppercase' }}>agent style</div>
          <div style={{ fontSize: 92, color: '#D85A30', marginTop: 12 }}>{a.name}</div>
          <div style={{ fontSize: 40, marginTop: 12 }}>{a.line}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 30, color: '#9f9e99' }}>
          {card ? `${card.first_name} · ${card.city}, ${card.state}` : 'meetmyagent.app'}
        </div>
      </div>
    ),
    size
  );
}
