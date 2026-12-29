import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ui/Toast";
import { AppLayout } from "@/src/layout/AppLayout";

const plusJakartaSans = localFont({
  src: [
    { path: "./fonts/plus-jakarta-sans-700.woff2", weight: "700", style: "normal" },
    { path: "./fonts/plus-jakarta-sans-800.woff2", weight: "800", style: "normal" },
  ],
  variable: "--font-display-face",
  display: "swap",
});

const inter = localFont({
  src: [
    { path: "./fonts/inter-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/inter-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-sans-face",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: [{ path: "./fonts/jetbrains-mono-500.woff2", weight: "500", style: "normal" }],
  variable: "--font-mono-face",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Pramansetu — Bharat Trust Log",
    template: "%s | Pramansetu",
  },
  description:
    "Don't just trust government records. Verify them. Public append-only transparency log prototype and offline browser verifier.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f8fc" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

// Runs synchronously before first paint to prevent dark-theme and language flash (FOUC).
const THEME_AND_LANG_INIT = `(function(){try{var t=localStorage.getItem("pramansetu-theme");if(t!=="dark"&&t!=="light"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.dataset.theme=t;var l=localStorage.getItem("pramansetu_lang");if(l==="en"||l==="hi"||l==="mr"){document.documentElement.lang=l;}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_AND_LANG_INIT }} />
      </head>
      <body className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--ink)] font-sans antialiased">
        <ThemeProvider>
          <LanguageProvider>
            <ToastProvider>
              <AppLayout>{children}</AppLayout>
            </ToastProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
