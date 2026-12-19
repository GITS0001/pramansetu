import React from "react";
import Link from "next/link";
import type { HomeTranslations } from "@/lib/i18n";
import { DEMO_VIDEO_URL } from "@/lib/site";
import { ShieldCheckIcon } from "@/components/ui/Icons";
import { EyeIcon, LayersIcon, PenToolIcon } from "@/components/ui/Illustrations";
import { Section } from "./Section";

export interface HeroSectionProps {
  copy: HomeTranslations;
  /** Defaults to DEMO_VIDEO_URL from web/lib/site.ts; overrideable in unit tests to test both empty and non-empty states. */
  demoVideoUrl?: string;
}

const FLOW_STAGES = [
  {
    href: "/department",
    title: "Department",
    sub: "Revenue · Land · RTI",
    note: "Signs salted fingerprint",
    accentBorder: "border-[#2563EB]/70 hover:border-[#60A5FA]",
    iconBg: "bg-[#14284D] text-[#60A5FA]",
    Icon: PenToolIcon,
  },
  {
    href: "/#how-it-works",
    title: "Trust Log",
    sub: "Append-only Merkle tree",
    note: "Issues signed snapshot",
    accentBorder: "border-[#0D9488]/70 hover:border-[#5EEAD4]",
    iconBg: "bg-[#0B2B2A] text-[#5EEAD4]",
    Icon: LayersIcon,
  },
  {
    href: "/monitor",
    title: "Independent Monitor",
    sub: "Own evidence database",
    note: "Detects tampering & forks",
    accentBorder: "border-[#F59E0B]/70 hover:border-[#FCD34D]",
    iconBg: "bg-[#2E2208] text-[#FCD34D]",
    Icon: EyeIcon,
  },
  {
    href: "/verify",
    title: "Citizen",
    sub: "QR / .proof.json",
    note: "Offline browser check",
    accentBorder: "border-[#16A34A]/70 hover:border-[#86EFAC]",
    iconBg: "bg-[#0C2A1A] text-[#86EFAC]",
    Icon: ShieldCheckIcon,
  },
] as const;

export function HeroSection({ copy, demoVideoUrl = DEMO_VIDEO_URL }: HeroSectionProps) {
  const trimmedVideoUrl = demoVideoUrl.trim();

  return (
    <Section id="hero" variant="navy" ariaLabelledby="hero-heading" merklePattern>
      <div className="space-y-12">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/60 bg-[#14284D] px-3.5 py-1.5">
            <ShieldCheckIcon size={15} className="text-[#93C5FD]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#E5E9F0]">
              Pramansetu · Bharat Trust Log · GW-4
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-serif-heading text-3xl sm:text-5xl lg:text-[3.25rem] font-bold text-white leading-[1.12] tracking-tight"
          >
            {copy.heroHeadline}
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-[#E5E9F0] leading-[1.55] max-w-2xl mx-auto">
            {copy.heroSubtitle}
          </p>

          {copy.draftNote ? (
            <p className="text-xs sm:text-sm text-[#E5E9F0] inline-block border-l-2 border-[#0D9488] pl-3 text-left">
              {copy.draftNote}
            </p>
          ) : null}

          <div className="pt-1 space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/verify"
                className="min-h-[48px] px-6 py-3 rounded-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-base font-semibold inline-flex items-center gap-2 transition-colors duration-150"
              >
                <ShieldCheckIcon size={20} />
                <span>{copy.verifyCta}</span>
              </Link>

              <Link
                href="/#how-it-works"
                className="min-h-[48px] px-6 py-3 rounded-full border border-white/35 bg-white/10 hover:bg-white/15 text-white text-base font-semibold inline-flex items-center gap-2 transition-colors duration-150"
              >
                <span>{copy.howItWorksCta}</span>
              </Link>

              {trimmedVideoUrl ? (
                <a
                  href={trimmedVideoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-5 py-3 rounded-full text-[#E5E9F0] hover:text-white underline underline-offset-4 text-base font-semibold inline-flex items-center"
                >
                  {copy.watchDemoCta}
                </a>
              ) : null}
            </div>

            <p className="text-sm text-[#E5E9F0]">{copy.prototypeCaption}</p>
          </div>
        </div>

        {/* Interactive 4-stage flow bar from Figma design */}
        <div className="rounded-[16px] border border-[#1E2B44] bg-[#0F1E36] p-4 sm:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {FLOW_STAGES.map((stage, idx) => {
              const Icon = stage.Icon;
              return (
                <Link
                  key={stage.title}
                  href={stage.href}
                  className={`group rounded-[12px] border bg-[#0B1628] p-4 flex flex-col gap-2 transition-colors duration-150 ${stage.accentBorder}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0 ${stage.iconBg}`}
                      >
                        <Icon size={18} />
                      </span>
                      <span className="text-sm sm:text-base font-semibold text-white truncate">
                        {stage.title}
                      </span>
                    </div>
                    {idx < FLOW_STAGES.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="hidden lg:inline text-[#5EEAD4] text-sm font-semibold shrink-0"
                      >
                        →
                      </span>
                    ) : null}
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-[#E5E9F0]">{stage.sub}</p>
                  <p className="text-xs text-[#CBD5E1]">{stage.note}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </Section>
  );
}
