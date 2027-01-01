"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import Lightfall from "@/components/Lightfall";
import { Navbar } from "@/components/Navbar";
import { ServiceBanner } from "@/components/ServiceBanner";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { useTheme } from "@/components/ThemeProvider";
import { MainShell } from "@/components/landing/MainShell";
import { COMMON_SHELL_I18N } from "@/lib/i18nCommon";

/**
 * Shared Sealed Register application shell:
 * skip-to-content link, global Lightfall live background, sticky header, offline notice banner, <main id="main-content">, and footer.
 */
export function AppLayout({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();
  const { theme } = useTheme();
  const pathname = usePathname();
  const c = COMMON_SHELL_I18N[lang];
  const showLightfall = pathname === "/";
  return (
    <>
      {showLightfall ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 hidden overflow-hidden opacity-60 md:block"
        >
          <Lightfall
            colors={["#ffffff"]}
            backgroundColor="#94a3b8"
            speed={0.3}
            streakCount={4}
            streakWidth={0.3}
            twinkle={0.3}
            backgroundGlow={0.1}
            headGlow={1}
            bloom={0.6}
            mouseInteraction
            holdToWarp
            intro
            density={0.5}
            glow={0.2}
            depth={1.85}
            zoom={1.6}
            fade={0.5}
            mouseStrength={0.2}
            mouseRadius={0.2}
            lens={0.45}
            lightMode={theme === "light"}
          />
        </div>
      ) : null}
      <a href="#main-content" className="skip-link">
        {c.skipToMain}
      </a>
      <ServiceWorkerRegister />
      <Navbar />
      <ServiceBanner />
      <MainShell>{children}</MainShell>
      <Footer />
    </>
  );
}
