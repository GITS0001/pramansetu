"use client";

import React, { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { CheckIcon, FileTextIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { LayersIcon, LockIcon } from "@/components/ui/Illustrations";
import type { Lang } from "@/lib/i18n";
import { TiltCard } from "./TiltCard";

const CONSOLE_COPY: Record<
  Lang,
  {
    header: string;
    badge: string;
    stepOf: (n: number) => string;
    treeLabel: string;
    rootLabel: string;
    footerOk: string;
    footerChecks: string;
    steps: Array<{ title: string; value: string; icon: "file" | "lock" | "tree" | "shield" }>;
  }
> = {
  en: {
    header: "How your record gets checked",
    badge: "SAMPLE PREVIEW",
    stepOf: (n) => `STEP ${n} / 4`,
    treeLabel: "PUBLIC SEAL",
    rootLabel: "Public seal: 9de3…deedeb",
    footerOk: "Record matches the public log — unchanged",
    footerChecks: "4 CHECKS PASSED",
    steps: [
      { title: "Document selected", value: "demo-income-cert.json", icon: "file" },
      { title: "Unique record code checked", value: "Sealed code · a80b…9d91", icon: "lock" },
      { title: "Found in public log", value: "Entry #17 · Public timestamp", icon: "tree" },
      { title: "Result confirmed", value: "Logged & unchanged", icon: "shield" },
    ],
  },
  hi: {
    header: "आपके रिकॉर्ड की जांच कैसे होती है",
    badge: "सैंपल प्रीव्यू",
    stepOf: (n) => `चरण ${n} / 4`,
    treeLabel: "सार्वजनिक सील",
    rootLabel: "सार्वजनिक सील: 9de3…deedeb",
    footerOk: "रिकॉर्ड सार्वजनिक लॉग से मेल खाता है — अपरिवर्तित",
    footerChecks: "4 जांच सफल",
    steps: [
      { title: "दस्तावेज़ चुना गया", value: "demo-income-cert.json", icon: "file" },
      { title: "अद्वितीय रिकॉर्ड कोड जांचा गया", value: "सीलबंद कोड · a80b…9d91", icon: "lock" },
      { title: "सार्वजनिक लॉग में मिला", value: "प्रविष्टि #17 · सार्वजनिक समय-मुहर", icon: "tree" },
      { title: "परिणाम पुष्ट", value: "दर्ज और अपरिवर्तित", icon: "shield" },
    ],
  },
  mr: {
    header: "तुमची नोंद कशी तपासली जाते",
    badge: "नमुना प्रीव्ह्यू",
    stepOf: (n) => `टप्पा ${n} / 4`,
    treeLabel: "सार्वजनिक सील",
    rootLabel: "सार्वजनिक सील: 9de3…deedeb",
    footerOk: "नोंद सार्वजनिक लॉगशी जुळते — अपरिवर्तित",
    footerChecks: "4 तपासण्या यशस्वी",
    steps: [
      { title: "कागदपत्र निवडले", value: "demo-income-cert.json", icon: "file" },
      { title: "खास रेकॉर्ड कोड तपासला", value: "सीलबंद कोड · a80b…9d91", icon: "lock" },
      { title: "सार्वजनिक लॉगमध्ये सापडले", value: "नोंद #17 · सार्वजनिक वेळ-मोहर", icon: "tree" },
      { title: "निकाल पक्का झाला", value: "नोंदवलेले व अपरिवर्तित", icon: "shield" },
    ],
  },
};

export function MiniMerkleSvg({ leaf = 1 }: { leaf?: number }) {
  const nodes = [
    [110, 21],
    [57, 69],
    [163, 69],
    [31, 117],
    [83, 117],
    [137, 117],
    [189, 117],
  ] as const;
  const active = [0, leaf < 2 ? 1 : 2, leaf + 3];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ] as const;

  return (
    <svg
      role="img"
      aria-label={`Merkle tree illustration highlighting leaf ${leaf + 1} and its path to the signed root`}
      viewBox="0 0 220 147"
      className="mx-auto w-full max-w-[220px] overflow-visible"
    >
      {edges.map(([a, b]) => (
        <path
          key={b}
          d={`M${nodes[a][0]} ${nodes[a][1]}V${(nodes[a][1] + nodes[b][1]) / 2}H${nodes[b][0]}V${nodes[b][1]}`}
          fill="none"
          stroke={active.includes(a) && active.includes(b) ? "#2563eb" : "var(--line)"}
          strokeWidth="1.75"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect
            x="-12"
            y="-12"
            width="24"
            height="24"
            rx="6"
            fill={i === 0 ? "#2563eb" : active.includes(i) ? "var(--wash)" : "var(--panel)"}
            stroke={i === 0 ? "#2563eb" : active.includes(i) ? "#2563eb" : "var(--line)"}
            strokeWidth="1.5"
          />
          <path
            d={i === 0 ? "m-4 0 3 3 5-6" : "M-4 -2h8m-8 4h8"}
            stroke={i === 0 ? "#ffffff" : "var(--brand)"}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      ))}
      <text
        x="110"
        y="144"
        textAnchor="middle"
        fill="var(--muted)"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        LEAF #17
      </text>
    </svg>
  );
}

function StepIcon({ name }: { name: string }) {
  if (name === "file") return <FileTextIcon size={16} />;
  if (name === "lock") return <LockIcon size={16} />;
  if (name === "tree") return <LayersIcon size={16} />;
  return <ShieldCheckIcon size={16} />;
}

/**
 * Interactive Verification Pipeline preview card.
 * Keyboard-accessible buttons + subtle auto-cycling (paused when prefers-reduced-motion is set).
 */
export function ProofConsole() {
  const { lang } = useLanguage();
  const c = CONSOLE_COPY[lang] ?? CONSOLE_COPY.en;
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % 4), 2400);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="ps-glow-breathe pointer-events-none absolute inset-x-2 -inset-y-6 -z-10 rounded-[36px] bg-[#659bff]/14 blur-3xl"
      />
      <TiltCard maxTilt={3.2} className="rounded-2xl">
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-offset)]">
        {/* Crisp civic console header (no generic macOS traffic-light dots) */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--page)] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--ink)]">
            <span
              className="grid size-6 place-items-center rounded-md bg-[var(--saffron-soft)] border border-[var(--saffron-border)] text-[var(--saffron)]"
              aria-hidden="true"
            >
              <ShieldCheckIcon size={14} />
            </span>
            <span>{c.header}</span>
            <span className="font-mono text-xs font-semibold text-[var(--saffron)] bg-[var(--saffron-soft)] px-2 py-0.5 rounded-md">
              {c.stepOf(step + 1)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Play pipeline preview" : "Pause pipeline preview"}
              className="rounded-md border border-[var(--line)] bg-[var(--panel)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--ink)] hover:bg-[var(--soft)] cursor-pointer transition-colors"
            >
              {paused ? "Play" : "Pause"}
            </button>
            <span className="rounded-md border border-[var(--line)] bg-[var(--panel)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--muted)]">
              {c.badge}
            </span>
          </div>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-[1.15fr_1fr] sm:p-5">
          <ol className="space-y-2">
            {c.steps.map((w, i) => {
              const active = i === step;
              return (
                <li key={w.title}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStep(i)}
                    className={`w-full text-left flex items-center gap-3 rounded-xl border p-2.5 cursor-pointer transition-all duration-200 ${
                      active
                        ? "border-[var(--accent-border)] bg-[var(--wash)] shadow-[0_2px_10px_-6px_rgba(37,99,235,0.45)]"
                        : "border-[var(--line)] bg-[var(--page)] hover:bg-[var(--soft)]/60"
                    }`}
                  >
                    <span
                      className={`grid size-8 shrink-0 place-items-center rounded-lg transition-colors ${
                        i === 3
                          ? "bg-[var(--safe)] text-[var(--good)]"
                          : active
                            ? "bg-[var(--brand-cta)] text-white"
                            : "bg-[var(--wash)] text-[var(--brand)]"
                      }`}
                    >
                      <StepIcon name={w.icon} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold leading-tight text-[var(--ink)]">{w.title}</p>
                      <p className="mt-0.5 font-mono text-xs text-[var(--muted)] truncate">{w.value}</p>
                    </div>
                    <CheckIcon size={15} className="text-[var(--good)] shrink-0" />
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="ps-dots flex min-h-[196px] flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--page)] p-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--panel)] px-2 py-1 font-mono text-xs font-semibold text-[var(--muted)]">
              <LayersIcon size={13} /> {c.treeLabel}
            </span>
            <MiniMerkleSvg leaf={step} />
            <span className="rounded-md border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-center font-mono text-xs text-[var(--muted)]">
              {c.rootLabel}
            </span>
          </div>
        </div>

        <div className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--safe-border)] bg-[var(--safe)] px-3.5 py-2.5 text-sm text-[var(--good)] sm:mx-5 sm:mb-5">
          <span className="flex items-center gap-2 font-semibold">
            <ShieldCheckIcon size={17} /> {c.footerOk}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-[var(--good-solid)] motion-safe:animate-[proof-pulse_2s_infinite]" />
            {c.footerChecks}
          </span>
        </div>
      </div>
      </TiltCard>
    </div>
  );
}
