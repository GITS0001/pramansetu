"use client";

import React from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ServiceBanner } from "@/components/ServiceBanner";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { MainShell } from "@/components/landing/MainShell";

/**
 * Shared Sealed Register application shell:
 * skip-to-content link, sticky header, offline notice banner, <main id="main-content">, and footer.
 */
export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <ServiceWorkerRegister />
      <Navbar />
      <ServiceBanner />
      <MainShell>{children}</MainShell>
      <Footer />
    </>
  );
}
