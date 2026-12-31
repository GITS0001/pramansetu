"use client";

import React from "react";
import { usePathname } from "next/navigation";

export function MainShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className={
        isLanding
          ? "relative z-10 flex-1 w-full focus:outline-none"
          : "relative z-10 flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8 sm:py-10 focus:outline-none"
      }
    >
      {children}
    </main>
  );
}
