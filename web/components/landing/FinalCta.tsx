"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { ShieldCheckIcon } from "@/components/ui/Icons";
import type { Lang } from "@/lib/i18n";

const COPY: Record<
  Lang,
  { titleStart: string; titleAccent: string; desc: string; verify: string; log: string }
> = {
  en: {
    titleStart: "Check before you rely. ",
    titleAccent: "Verify.",
    desc: "Try a complete offline proof check in seconds or explore the live transparency register. No account, no upload.",
    verify: "Verify a record",
    log: "Open log explorer",
  },
  hi: {
    titleStart: "भरोसा करने से पहले जांचें। ",
    titleAccent: "सत्यापित करें।",
    desc: "कुछ सेकंड में पूरा ऑफ़लाइन प्रमाण जांच आज़माएँ या लाइव ट्रांसपेरेंसी रजिस्टर देखें। कोई खाता या अपलोड आवश्यक नहीं।",
    verify: "रिकॉर्ड सत्यापित करें",
    log: "लॉग एक्सप्लोरर खोलें",
  },
  mr: {
    titleStart: "विश्वास ठेवण्यापूर्वी तपासा. ",
    titleAccent: "सत्यापित करा.",
    desc: "काही सेकंदांत संपूर्ण ऑफलाइन पुरावा तपासणी करून पहा किंवा लाइव्ह ट्रान्सपरन्सी रजिस्टर पहा. खाते किंवा अपलोडची गरज नाही.",
    verify: "नोंद सत्यापित करा",
    log: "लॉग एक्सप्लोरर उघडा",
  },
};

export function FinalCta() {
  const { lang } = useLanguage();
  const c = COPY[lang] ?? COPY.en;

  return (
    <section className="px-4 sm:px-6 py-12 sm:py-16 bg-[var(--panel)]">
      <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[26px] border border-[var(--line-strong)] bg-linear-to-br from-[#0e1b33] via-[#0b1628] to-[#081120] px-6 py-12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_26px_54px_-28px_rgba(0,0,0,0.75)] sm:px-12 sm:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#36507a_1px,transparent_1px)] bg-[size:22px_22px] opacity-25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-[var(--brand-cta)] opacity-20 blur-3xl"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-xl space-y-4">
            <h2 className="text-3xl sm:text-5xl font-bold leading-[1.08] tracking-[-.04em] text-white">
              {c.titleStart}
              <span className="text-[#93c5fd]">{c.titleAccent}</span>
            </h2>
            <p className="text-base sm:text-lg leading-7 text-[#c9daf3]">{c.desc}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/verify"
              className="min-h-[48px] px-5 py-2.5 rounded-full bg-white hover:bg-[#e3edfc] text-[#0b1628] text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <ShieldCheckIcon size={18} />
              <span>{c.verify}</span>
            </Link>
            <Link
              href="/log"
              className="min-h-[48px] px-5 py-2.5 rounded-full border border-[#4a638b] hover:bg-[#16253a] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <span>{c.log}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
