import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ServiceBanner } from "@/components/ServiceBanner";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { ToastProvider } from "@/components/ui/Toast";

export const metadata: Metadata = {
  title: "Pramansetu — Bharat Trust Log",
  description: "Tamper-evident transparency log and offline citizen record verifier.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-white text-[#131A2E]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <LanguageProvider>
          <ToastProvider>
            <ServiceWorkerRegister />
            <Navbar />
            <ServiceBanner />
            <main
              id="main-content"
              className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8"
            >
              {children}
            </main>
            <Footer />
          </ToastProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
