import React from "react";
import Link from "next/link";
import type { HomeTranslations } from "@/lib/i18n";
import { DEMO_VIDEO_URL } from "@/lib/site";
import { ShieldCheckIcon } from "@/components/ui/Icons";
import { Section } from "./Section";

export interface HeroSectionProps {
  copy: HomeTranslations;
  /** Defaults to DEMO_VIDEO_URL from web/lib/site.ts; overrideable in unit tests to test both empty and non-empty states. */
  demoVideoUrl?: string;
}

/**
 * Neutral 1.75px line-art bridge ("setu") connecting an issued document to an append-only log,
 * styled for the navy (#131A2E) hero band without any approval seal or checkmark badge.
 */
function NavyBridgeHeroArt() {
  return (
    <svg
      viewBox="0 0 380 232"
      fill="none"
      role="img"
      aria-label="Illustration of a government document connected across a bridge to an append-only transparency log"
      className="w-full max-w-[360px] h-auto mx-auto"
    >
      {/* Subtle baseline */}
      <path d="M22 188H358" stroke="#E5E9F0" strokeOpacity="0.28" strokeWidth="1.75" strokeLinecap="round" />

      {/* Left: Issued Document */}
      <rect
        x="32"
        y="52"
        width="92"
        height="120"
        rx="12"
        fill="#FFFFFF"
        stroke="#E5E9F0"
        strokeWidth="1.75"
      />
      <path d="M50 78H106" stroke="#131A2E" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M50 96H100" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M50 112H92" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M50 128H98" stroke="#475569" strokeWidth="1.75" strokeLinecap="round" />
      <rect
        x="50"
        y="144"
        width="44"
        height="14"
        rx="7"
        fill="#F7F9FB"
        stroke="#C9A227"
        strokeWidth="1.75"
      />

      {/* Center: Setu (Bridge) */}
      <path
        d="M132 156C154 96 226 96 248 156"
        stroke="#E5E9F0"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path d="M128 156H252" stroke="#C9A227" strokeWidth="2.25" strokeLinecap="round" />
      <path
        d="M158 122V156M190 111V156M222 122V156"
        stroke="#1F8A3B"
        strokeWidth="1.75"
        strokeLinecap="round"
      />

      {/* Right: Append-only Merkle Log Snapshots */}
      <rect
        x="258"
        y="48"
        width="90"
        height="36"
        rx="10"
        fill="#FFFFFF"
        stroke="#E5E9F0"
        strokeWidth="1.75"
      />
      <circle cx="276" cy="66" r="5" fill="#1F8A3B" />
      <path d="M290 66H332" stroke="#131A2E" strokeWidth="1.75" strokeLinecap="round" />

      <rect
        x="258"
        y="94"
        width="90"
        height="36"
        rx="10"
        fill="#FFFFFF"
        stroke="#E5E9F0"
        strokeWidth="1.75"
      />
      <circle cx="276" cy="112" r="5" fill="#C9A227" />
      <path d="M290 112H332" stroke="#131A2E" strokeWidth="1.75" strokeLinecap="round" />

      <rect
        x="258"
        y="140"
        width="90"
        height="36"
        rx="10"
        fill="#F7F9FB"
        stroke="#CBD5E1"
        strokeWidth="1.75"
      />
      <circle cx="276" cy="158" r="5" fill="#131A2E" />
      <path d="M290 158H332" stroke="#334155" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

export function HeroSection({ copy, demoVideoUrl = DEMO_VIDEO_URL }: HeroSectionProps) {
  const trimmedVideoUrl = demoVideoUrl.trim();

  return (
    <Section id="hero" variant="navy" ariaLabelledby="hero-heading" merklePattern>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="h-1 w-8 rounded-full bg-[#C9A227]" />
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#E5E9F0]">
              Pramansetu · GW-4
            </span>
          </div>

          <h1
            id="hero-heading"
            className="font-serif-heading text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white leading-tight"
          >
            {copy.heroHeadline}
          </h1>

          <p className="text-base sm:text-lg text-[#E5E9F0] leading-[1.55] prose-measure">
            {copy.heroSubtitle}
          </p>

          {copy.draftNote ? (
            <p className="text-xs sm:text-sm text-[#E5E9F0] border-l-2 border-[#C9A227] pl-3">
              {copy.draftNote}
            </p>
          ) : null}

          <div className="pt-1 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/verify"
                className="min-h-[48px] px-6 py-3 rounded-full bg-[var(--green-text)] hover:bg-[#145E27] text-white text-base font-semibold inline-flex items-center gap-2 transition-colors duration-150"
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

        <div className="lg:col-span-5">
          <NavyBridgeHeroArt />
        </div>
      </div>
    </Section>
  );
}
