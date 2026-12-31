"use client";

import React from "react";
import { Footer } from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { ServiceBanner } from "@/components/ServiceBanner";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { MainShell } from "@/components/landing/MainShell";
import { COMMON_SHELL_I18N } from "@/lib/i18nCommon";

/**
 * Shared Sealed Register application shell:
 * skip-to-content link, sticky header, offline notice banner, <main id="main-content">, and footer.
 */
export function AppLayout({ children }: { children: React.ReactNode }) {
  const { lang } = useLanguage();
  const c = COMMON_SHELL_I18N[lang];
  return (
    <>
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
