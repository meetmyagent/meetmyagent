"use client";

import { useState } from "react";

export default function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try { await navigator.share({ title, url }); return; } catch { /* closed the share sheet */ }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked */ }
  }
  return (
    <button type="button" onClick={share} className="w-full py-3.5 rounded-xl bg-[#D85A30] hover:bg-[#993C1D] text-white font-medium text-sm transition-colors">
      {copied ? "Link copied" : "Share my style card"}
    </button>
  );
}
