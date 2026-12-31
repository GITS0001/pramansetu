"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { BridgeMarkIcon, CheckIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import type { Lang } from "@/lib/i18n";

const COPY: Record<
  Lang,
  {
    badge: string;
    titleStart: string;
    titleAccent: string;
    desc: string;
    perks: [string, string, string];
    verify: string;
    log: string;
    guide: string;
  }
> = {
  en: {
    badge: "PRAMANSETU",
    titleStart: "Check before you rely. ",
    titleAccent: "Verify.",
    desc: "Run a full offline Ed25519 + Merkle proof check right inside your browser, or inspect the public transparency register.",
    perks: ["No account needed", "Works offline", "Zero private data uploaded"],
    verify: "Verify a record",
    log: "Open log explorer",
    guide: "How it works →",
  },
  hi: {
    badge: "प्रमाणसेतु",
    titleStart: "भरोसा करने से पहले जांचें। ",
    titleAccent: "सत्यापित करें।",
    desc: "अपने ब्राउज़र में पूरा ऑफ़लाइन Ed25519 + मर्कल प्रमाण जांच चलाएँ, या सार्वजनिक ट्रांसपेरेंसी रजिस्टर देखें।",
    perks: ["कोई खाता आवश्यक नहीं", "ऑफ़लाइन काम करता है", "निजी डेटा अपलोड नहीं होता"],
    verify: "रिकॉर्ड सत्यापित करें",
    log: "लॉग एक्सप्लोरर खोलें",
    guide: "यह कैसे काम करता है →",
  },
  mr: {
    badge: "प्रमाणसेतू",
    titleStart: "विश्वास ठेवण्यापूर्वी तपासा. ",
    titleAccent: "सत्यापित करा.",
    desc: "तुमच्या ब्राउझरमध्ये संपूर्ण ऑफलाइन Ed25519 + मर्कल पुरावा तपासणी करा, किंवा सार्वजनिक ट्रान्सपरन्सी रजिस्टर पहा.",
    perks: ["खात्याची गरज नाही", "ऑफलाइन चालते", "खाजगी डेटा अपलोड होत नाही"],
    verify: "नोंद सत्यापित करा",
    log: "लॉग एक्सप्लोरर उघडा",
    guide: "हे कसे चालते →",
  },
};

export function FinalCta() {
  const { lang } = useLanguage();
  const c = COPY[lang] ?? COPY.en;

  return (
    <section className="relative px-4 sm:px-6 py-14 sm:py-20 bg-[color-mix(in_srgb,var(--page)_65%,transparent)] border-t border-[var(--line)]">
      <div
        aria-hidden="true"
        className="ps-page-dots pointer-events-none select-none absolute inset-0 opacity-40"
      />
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[28px] border border-white/12 bg-linear-to-br from-[#141418] via-[#0e0e12] to-[#09090b] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_28px_60px_-28px_rgba(0,0,0,0.85)]">
        {/* Saffron -> Blue -> Teal accent hairline */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-linear-to-r from-[#f97316] via-[#3b82f6] to-[#14b8a6]"
        />
        <div
          aria-hidden="true"
          className="ps-page-dots pointer-events-none absolute inset-0 opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-80 rounded-full bg-[#f97316]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 size-72 rounded-full bg-[#3b82f6]/15 blur-3xl"
        />

        <div className="relative px-6 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10">
          <div className="max-w-xl space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#fb923c]/35 bg-[#f97316]/12 pl-1.5 pr-3.5 py-1">
              <BridgeMarkIcon size={22} />
              <span className="font-display text-xs sm:text-[13px] font-extrabold tracking-[0.12em] text-white">
                {c.badge}
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold leading-[1.08] tracking-[-.04em] text-white">
              {c.titleStart}
              <span className="text-[#fb923c]">{c.titleAccent}</span>
            </h2>

            <p className="text-base sm:text-lg leading-7 text-[#d4d4d8]">{c.desc}</p>

            <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-sm font-medium text-[#e4e4e7]">
              {c.perks.map((perk) => (
                <li key={perk} className="inline-flex items-center gap-1.5">
                  <CheckIcon size={15} className="text-[#4ade80] shrink-0" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-stretch gap-3 lg:min-w-[240px]">
            <Link
              href="/verify"
              className="min-h-[50px] px-6 py-3 rounded-full bg-[#c2410c] hover:bg-[#9a3412] active:scale-[0.98] text-white text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_-8px_rgba(194,65,12,0.55)] transition-all"
            >
              <ShieldCheckIcon size={18} />
              <span>{c.verify}</span>
            </Link>
            <Link
              href="/log"
              className="min-h-[48px] px-6 py-2.5 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 active:scale-[0.98] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center transition-all"
            >
              {c.log}
            </Link>
            <Link
              href="/how-it-works"
              className="min-h-[40px] px-4 py-1.5 text-center text-sm font-semibold text-[#fb923c] hover:text-white transition-colors"
            >
              {c.guide}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
