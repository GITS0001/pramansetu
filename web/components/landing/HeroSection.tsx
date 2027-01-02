"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import type { HomeTranslations, Lang } from "@/lib/i18n";
import { DEMO_VIDEO_URL } from "@/lib/site";
import { BridgeMarkIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { EyeIcon, LayersIcon, PenToolIcon } from "@/components/ui/Illustrations";
import { TiltCard } from "./TiltCard";

export interface HeroSectionProps {
  copy: HomeTranslations;
  /** Defaults to DEMO_VIDEO_URL from web/lib/site.ts; overrideable in unit tests. */
  demoVideoUrl?: string;
}

const TRUST_FLOW_COPY: Record<
  Lang,
  {
    badgeLeft: string;
    badgeRight: string;
    flowLabel: string;
    items: Array<{ title: string; subtitle: string; note: string }>;
  }
> = {
  en: {
    badgeLeft: "BHARAT TRUST LOG",
    badgeRight: "PUBLIC PROOF · GW-4",
    flowLabel: "Explore how your record gets checked",
    items: [
      {
        title: "Department",
        subtitle: "Revenue · Land · RTI",
        note: "Stamps each issued record with a verified department seal.",
      },
      {
        title: "Public Record Log",
        subtitle: "Permanent public register",
        note: "Locks every record with a public timestamp & record seal.",
      },
      {
        title: "Independent Watchdog",
        subtitle: "Separate audit copy",
        note: "Catches any secret edit, deletion, or backdating.",
      },
      {
        title: "Citizen",
        subtitle: "Scan QR / upload file / paste code",
        note: "Check right on your phone — even without internet.",
      },
    ],
  },
  hi: {
    badgeLeft: "भारत ट्रस्ट लॉग",
    badgeRight: "सार्वजनिक प्रमाण · GW-4",
    flowLabel: "देखें रिकॉर्ड की जांच कैसे होती है",
    items: [
      {
        title: "सरकारी विभाग",
        subtitle: "राजस्व · भूमि · RTI",
        note: "हर जारी रिकॉर्ड पर सत्यापित विभागीय मुहर लगाता है।",
      },
      {
        title: "सार्वजनिक रिकॉर्ड लॉग",
        subtitle: "स्थायी सार्वजनिक रजिस्टर",
        note: "हर रिकॉर्ड को सार्वजनिक समय-मुहर व सील में लॉक करता है।",
      },
      {
        title: "स्वतंत्र निगरानी",
        subtitle: "अलग ऑडिट प्रति",
        note: "किसी भी गुप्त बदलाव, विलोपन या तारीख बदलने को पकड़ता है।",
      },
      {
        title: "नागरिक",
        subtitle: "QR स्कैन / फ़ाइल अपलोड / कोड पेस्ट",
        note: "बिना इंटरनेट के भी सीधे अपने फ़ोन पर जांचें।",
      },
    ],
  },
  mr: {
    badgeLeft: "भारत ट्रस्ट लॉग",
    badgeRight: "सार्वजनिक पुरावा · GW-4",
    flowLabel: "नोंद कशी तपासली जाते ते पहा",
    items: [
      {
        title: "सरकारी विभाग",
        subtitle: "महसूल · भूमी · RTI",
        note: "प्रत्येक जारी नोंदीवर सत्यापित विभागीय मोहर लावतो.",
      },
      {
        title: "सार्वजनिक नोंद लॉग",
        subtitle: "कायमचे सार्वजनिक रजिस्टर",
        note: "प्रत्येक नोंद सार्वजनिक वेळ-मोहर व सीलसह लॉक करतो.",
      },
      {
        title: "स्वतंत्र निरीक्षक",
        subtitle: "वेगळी ऑडिट प्रत",
        note: "कोणताही गुपचूप बदल, हटवणे किंवा तारीख बदल पकडतो.",
      },
      {
        title: "नागरिक",
        subtitle: "QR स्कॅन / फाइल अपलोड / कोड पेस्ट",
        note: "इंटरनेटशिवायही थेट तुमच्या फोनवर तपासा.",
      },
    ],
  },
};

const FLOW_META = [
  { href: "/department", step: "01", Icon: PenToolIcon },
  { href: "/log", step: "02", Icon: LayersIcon },
  { href: "/monitor", step: "03", Icon: EyeIcon },
  { href: "/verify", step: "04", Icon: ShieldCheckIcon },
] as const;

export function HeroSection({ copy, demoVideoUrl = DEMO_VIDEO_URL }: HeroSectionProps) {
  const { lang } = useLanguage();
  const tf = TRUST_FLOW_COPY[lang] ?? TRUST_FLOW_COPY.en;
  const trimmedVideoUrl = demoVideoUrl.trim();

  return (
    <section
      id="hero"
      tabIndex={-1}
      aria-labelledby="hero-heading"
      className="relative isolate scroll-mt-20 overflow-hidden border-b border-[var(--line)] bg-transparent focus:outline-none"
    >
      {/* Subtle breathing radial glow & masked dot-grid */}
      <div
        aria-hidden="true"
        className="ps-glow-breathe pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_85%_at_50%_0%,var(--hero-glow),transparent)]"
      />
      <div
        aria-hidden="true"
        className="ps-hero-grid pointer-events-none absolute inset-0 opacity-55 [mask-image:linear-gradient(90deg,black,transparent_28%,transparent_72%,black)]"
      />

      {/* Decorative side circuit traces */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-20 left-0 hidden h-auto w-[19vw] max-w-[260px] text-[var(--hero-trace)] lg:block"
        style={{ opacity: "var(--hero-trace-opacity, 0.22)" }}
        viewBox="0 0 260 250"
        fill="none"
      >
        <path
          d="M0 36h50v58h56v52h54m-54-52V68h50M0 210h50v-64h56m-56 64h94v-26h54"
          stroke="currentColor"
        />
        <g stroke="currentColor" fill="var(--page)">
          <rect x="46" y="90" width="8" height="8" rx="2" />
          <rect x="102" y="142" width="8" height="8" rx="2" />
          <rect x="46" y="206" width="8" height="8" rx="2" />
          <rect x="152" y="64" width="8" height="8" rx="2" />
        </g>
      </svg>
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-0 hidden h-auto w-[19vw] max-w-[260px] -scale-x-100 text-[var(--hero-trace)] lg:block"
        style={{ opacity: "var(--hero-trace-opacity, 0.22)" }}
        viewBox="0 0 260 250"
        fill="none"
      >
        <path
          d="M0 36h50v58h56v52h54m-54-52V68h50M0 210h50v-64h56m-56 64h94v-26h54"
          stroke="currentColor"
        />
        <g stroke="currentColor" fill="var(--page)">
          <rect x="46" y="90" width="8" height="8" rx="2" />
          <rect x="102" y="142" width="8" height="8" rx="2" />
          <rect x="46" y="206" width="8" height="8" rx="2" />
          <rect x="152" y="64" width="8" height="8" rx="2" />
        </g>
      </svg>

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 pb-8 sm:pt-10 sm:pb-10 lg:pt-11 lg:pb-10">
        <div className="text-center max-w-4xl mx-auto space-y-4 sm:space-y-5">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-[var(--saffron-border)] bg-[var(--saffron-soft)] pl-2 pr-4 py-1.5 shadow-[var(--shadow-card)]">
            <BridgeMarkIcon size={24} />
            <span className="font-display text-sm sm:text-[15px] font-extrabold tracking-[0.12em] text-[var(--ink)]">
              PRAMAN<span className="text-[var(--saffron)]">SETU</span>
            </span>
          </div>

          <h1
            id="hero-heading"
            className="ps-hero-headline font-bold text-[var(--ink)] text-balance"
          >
            {copy.heroHeadline}
          </h1>

          <p className="mx-auto max-w-[660px] text-base sm:text-[19px] leading-[1.68] text-[var(--muted)] text-pretty">
            {copy.heroSubtitle}
          </p>

          {copy.draftNote ? (
            <p className="text-xs sm:text-sm text-[var(--muted)] inline-block border-l-2 border-[var(--brand-cta)] pl-3 text-left">
              {copy.draftNote}
            </p>
          ) : null}

          <div className="pt-1 space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/verify"
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] active:scale-[0.98] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(37,99,235,0.28)] transition-all"
              >
                <ShieldCheckIcon size={19} />
                <span>{copy.verifyCta}</span>
                <span aria-hidden="true">→</span>
              </Link>

              <Link
                href="/how-it-works"
                className="min-h-[48px] px-6 py-2.5 rounded-full border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-[var(--ink)] text-sm sm:text-base font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>{copy.howItWorksCta}</span>
              </Link>

              {trimmedVideoUrl ? (
                <a
                  href={trimmedVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-4 py-2.5 rounded-full text-[var(--brand)] hover:underline underline-offset-4 text-sm sm:text-base font-semibold inline-flex items-center"
                >
                  {copy.watchDemoCta}
                </a>
              ) : null}
            </div>

            <p className="text-sm text-[var(--muted)]">{copy.prototypeCaption}</p>
          </div>
        </div>

        {/* Frosted 4-stage Trust Flow grid */}
        <div
          aria-label={tf.flowLabel}
          className="mt-6 sm:mt-8 grid gap-3 rounded-[22px] border border-[var(--line)] bg-[var(--panel)]/65 p-2.5 sm:p-3 backdrop-blur-md shadow-[inset_0_1px_0_var(--panel),0_20px_36px_-30px_rgba(37,75,129,0.4)] sm:grid-cols-2 lg:grid-cols-4"
        >
          {FLOW_META.map((meta, idx) => {
            const Icon = meta.Icon;
            const stage = tf.items[idx];
            return (
              <TiltCard key={meta.href} maxTilt={5} className="rounded-2xl">
                <Link
                  href={meta.href}
                  className="group h-full rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-3.5 flex flex-col justify-between gap-2.5 shadow-[var(--shadow-card)] hover:border-[var(--accent-border)] transition-all duration-150"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-9 place-items-center rounded-lg border border-[var(--line)] bg-[var(--wash)] text-[var(--brand)]">
                      <Icon size={18} />
                    </span>
                    <span className="font-mono text-xs font-bold text-[var(--saffron)] flex items-center gap-1.5">
                      {meta.step}
                      <span className="text-[var(--brand)] group-hover:translate-x-0.5 transition-transform">
                        →
                      </span>
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block font-bold tracking-tight text-[var(--ink)]">
                      {stage.title}
                    </span>
                    <span className="block text-sm font-medium text-[var(--muted)]">
                      {stage.subtitle}
                    </span>
                    <span className="block text-xs sm:text-sm leading-5 text-[var(--muted)]">
                      {stage.note}
                    </span>
                  </div>
                </Link>
              </TiltCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
