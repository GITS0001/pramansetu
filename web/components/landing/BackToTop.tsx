"use client";

import React, { useEffect, useState } from "react";
import { ChevronDownIcon } from "@/components/ui/Icons";

export function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="no-print fixed right-4 bottom-4 z-30 min-w-[44px] min-h-[44px] rounded-lg border border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--soft)] shadow-[var(--shadow-card)] inline-flex items-center justify-center cursor-pointer transition-colors"
    >
      <ChevronDownIcon size={20} className="rotate-180" />
    </button>
  );
}
