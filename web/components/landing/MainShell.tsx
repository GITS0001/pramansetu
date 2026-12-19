"use client";

import React from "react";
import { usePathname } from "next/navigation";

/**
 * Allows the landing page ("/") to render full-bleed alternating white / pale / navy bands,
 * while keeping every workspace route (/verify, /department, /monitor, /attack, /tree)
 * inside its existing max-w-[1200px] padded container.
 */
export function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={
        isLanding
          ? "flex-1 w-full focus:outline-none"
          : "flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 focus:outline-none"
      }
    >
      {children}
    </main>
  );
}
