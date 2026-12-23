"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import {
  CameraIcon,
  FileTextIcon,
  RefreshIcon,
  ShieldCheckIcon,
  WifiOffIcon,
} from "@/components/ui/Icons";
import { EyeIcon, LayersIcon, LockIcon } from "@/components/ui/Illustrations";
import type { Lang } from "@/lib/i18n";
import { MiniMerkleSvg } from "./ProofConsole";
import { TiltCard } from "./TiltCard";

type CardKey =
  | "qr"
  | "tamper"
  | "keys"
  | "merkle"
  | "history"
  | "monitor"
  | "offline"
  | "privacy";

interface FeatureCardCopy {
  key: CardKey;
  title: string;
  desc: string;
  action: string;
  href?: string;
}

const FEATURES_I18N: Record<Lang, FeatureCardCopy[]> = {
  en: [
    {
      key: "qr",
      title: "Instant QR Check",
      desc: "Scan a QR code or upload a .proof.json file to verify locally on your device.",
      action: "Open verifier",
      href: "/verify",
    },
    {
      key: "tamper",
      title: "Tamper Detection",
      desc: "Compare salted fingerprints to catch even a single edited digit immediately.",
      action: "Toggle edit",
    },
    {
      key: "keys",
      title: "Registered Keys",
      desc: "Check every signature against the office's enrolled key history at that index.",
      action: "Inspect key",
    },
    {
      key: "merkle",
      title: "Transparency Log",
      desc: "Follow a compact Merkle proof path from any leaf to the signed snapshot root.",
      action: "Next leaf",
    },
    {
      key: "history",
      title: "Linked History",
      desc: "Corrections append new linked entries while preserving every earlier version.",
      action: "Next version",
    },
    {
      key: "monitor",
      title: "Independent Monitor",
      desc: "Separate watchdog and witness services spot conflicting log snapshots fast.",
      action: "Simulate fork",
    },
    {
      key: "offline",
      title: "Offline Verifier",
      desc: "Works without internet after one visit using the cached key bundle and code.",
      action: "Open /verify",
      href: "/verify",
    },
    {
      key: "privacy",
      title: "Privacy First",
      desc: "Public entries hold salted hashes only — never names or raw documents.",
      action: "Switch view",
    },
  ],
  hi: [
    {
      key: "qr",
      title: "तुरंत QR जांच",
      desc: "अपने डिवाइस पर लोकल सत्यापन के लिए QR स्कैन करें या .proof.json अपलोड करें।",
      action: "वेरिफायर खोलें",
      href: "/verify",
    },
    {
      key: "tamper",
      title: "छेड़छाड़ पहचान",
      desc: "एक भी अंक बदलने पर सॉल्टेड फ़िंगरप्रिंट तुरंत असमेल दिखाता है।",
      action: "बदलाव देखें",
    },
    {
      key: "keys",
      title: "पंजीकृत कुंजियाँ",
      desc: "हर हस्ताक्षर को उस लॉग इंडेक्स पर सक्रिय विभाग कुंजी से जांचा जाता है।",
      action: "कुंजी देखें",
    },
    {
      key: "merkle",
      title: "ट्रांसपेरेंसी लॉग",
      desc: "किसी भी लीफ़ से हस्ताक्षरित स्नैपशॉट रूट तक मर्कल प्रूफ़ पथ देखें।",
      action: "अगली लीफ़",
    },
    {
      key: "history",
      title: "जुड़ा इतिहास",
      desc: "सुधार पुराने संस्करण मिटाए बिना नई जुड़ी प्रविष्टि जोड़ते हैं।",
      action: "अगला संस्करण",
    },
    {
      key: "monitor",
      title: "स्वतंत्र मॉनिटर",
      desc: "अलग वॉचडॉग और विटनेस सेवाएं परस्पर विरोधी स्नैपशॉट तुरंत पकड़ती हैं।",
      action: "फ़ॉर्क देखें",
    },
    {
      key: "offline",
      title: "ऑफ़लाइन वेरिफायर",
      desc: "एक बार खुलने के बाद कैश्ड ट्रस्ट बंडल से बिना इंटरनेट काम करता है।",
      action: "/verify खोलें",
      href: "/verify",
    },
    {
      key: "privacy",
      title: "गोपनीयता प्रथम",
      desc: "सार्वजनिक लॉग में केवल सॉल्टेड हैश होते हैं — नाम या दस्तावेज़ कभी नहीं।",
      action: "दृश्य बदलें",
    },
  ],
  mr: [
    {
      key: "qr",
      title: "तात्काळ QR तपासणी",
      desc: "तुमच्या डिव्हाइसवर लोकल पडताळणीसाठी QR स्कॅन करा किंवा .proof.json अपलोड करा.",
      action: "वेरिफायर उघडा",
      href: "/verify",
    },
    {
      key: "tamper",
      title: "छेडछाड ओळख",
      desc: "एक अंक जरी बदलला तरी सॉल्टेड फिंगरप्रिंट लगेच विसंगती दाखवतो.",
      action: "बदल पहा",
    },
    {
      key: "keys",
      title: "नोंदणीकृत कीज",
      desc: "प्रत्येक स्वाक्षरी त्या लॉग इंडेक्सवरील नोंदणीकृत विभाग कीनुसार तपासली जाते.",
      action: "की पहा",
    },
    {
      key: "merkle",
      title: "ट्रान्सपरन्सी लॉग",
      desc: "कोणत्याही लीफपासून स्वाक्षरी केलेल्या स्नॅपशॉट रूटपर्यंत मर्कल मार्ग पहा.",
      action: "पुढील लीफ",
    },
    {
      key: "history",
      title: "जोडलेला इतिहास",
      desc: "दुरुस्त्या जुन्या आवृत्त्या न मिटवता नवीन जोडलेली नोंद तयार करतात.",
      action: "पुढील आवृत्ती",
    },
    {
      key: "monitor",
      title: "स्वतंत्र मॉनिटर",
      desc: "वेगळ्या वॉचडॉग व विटनेस सेवा विसंगत लॉग स्नॅपशॉट्स लगेच पकडतात.",
      action: "फॉर्क पहा",
    },
    {
      key: "offline",
      title: "ऑफलाइन वेरिफायर",
      desc: "एकदा उघडल्यावर कॅश्ड ट्रस्ट बंडलमुळे इंटरनेटशिवाय चालते.",
      action: "/verify उघडा",
      href: "/verify",
    },
    {
      key: "privacy",
      title: "गोपनीयता प्रथम",
      desc: "सार्वजनिक लॉगमध्ये फक्त सॉल्टेड हॅश असतात — नावे किंवा कागदपत्रे कधीच नाहीत.",
      action: "दृश्य बदला",
    },
  ],
};

function BentoIcon({ name }: { name: CardKey }) {
  if (name === "qr") return <CameraIcon size={18} />;
  if (name === "tamper") return <LockIcon size={18} />;
  if (name === "merkle") return <LayersIcon size={18} />;
  if (name === "history") return <RefreshIcon size={18} />;
  if (name === "monitor") return <EyeIcon size={18} />;
  if (name === "offline") return <WifiOffIcon size={18} />;
  if (name === "privacy") return <FileTextIcon size={18} />;
  return <ShieldCheckIcon size={18} />;
}

/** Rich mini-visuals locked inside h-[132px] so every card feels like a real interactive widget. */
function FeatureVisual({ cardKey, step }: { cardKey: CardKey; step: number }) {
  const toggled = step % 2 === 1;

  if (cardKey === "merkle") {
    return (
      <div className="w-full max-w-[162px]">
        <MiniMerkleSvg leaf={step % 4} />
      </div>
    );
  }

  if (cardKey === "qr") {
    return (
      <div className="flex items-center gap-3 w-full max-w-[200px] rounded-xl border border-[var(--line)] bg-[var(--panel)] p-2.5 shadow-sm">
        <div className="relative grid size-14 shrink-0 grid-cols-3 gap-0.5 rounded-lg border border-[var(--brand)]/40 bg-[var(--wash)] p-1.5">
          {[1, 1, 0, 1, 0, 1, 0, 1, 1].map((bit, i) => (
            <span
              key={i}
              className={`rounded-[2px] ${bit ? "bg-[var(--ink)]" : "bg-transparent"}`}
            />
          ))}
          <span className="absolute inset-x-1 top-1/2 h-0.5 rounded-full bg-[var(--saffron)]" />
        </div>
        <div className="text-left min-w-0">
          <p className="font-mono text-xs font-bold text-[var(--good)]">PSP1: VERIFIED</p>
          <p className="font-mono text-xs text-[var(--muted)] truncate">a80b…cb95</p>
          <span className="mt-1 inline-block rounded bg-[var(--safe)] px-1.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--good)]">
            Offline ready
          </span>
        </div>
      </div>
    );
  }

  if (cardKey === "tamper") {
    return (
      <div className="w-full space-y-1.5 text-left font-mono text-xs">
        <div className="flex items-center justify-between rounded-lg border border-[var(--safe-border)] bg-[var(--safe)] px-2.5 py-1.5 text-[var(--good)]">
          <span>LOG</span>
          <span className="font-semibold">a80b…9d91</span>
        </div>
        <div
          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 transition-colors ${
            toggled
              ? "border-[var(--alert-border)] bg-[var(--alert)] text-[var(--danger)]"
              : "border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]"
          }`}
        >
          <span>{toggled ? "EDIT" : "DOC"}</span>
          <span className="font-semibold">{toggled ? "d91c…204b ≠" : "a80b…9d91 ✓"}</span>
        </div>
      </div>
    );
  }

  if (cardKey === "keys") {
    return (
      <div className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] p-2.5 text-left space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-[var(--ink)]">
            {toggled ? "rev-k2 (new)" : "rev-k1 (active)"}
          </span>
          <span className="rounded-full bg-[var(--safe)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--good)]">
            ENROLLED
          </span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-[var(--soft)] overflow-hidden">
          <div
            className="h-full rounded-full bg-[var(--brand-cta)] transition-all duration-300"
            style={{ width: toggled ? "84%" : "58%" }}
          />
        </div>
        <p className="font-mono text-[11px] text-[var(--muted)]">
          {toggled ? "Ed25519 · idx #0018" : "active_at_idx #0017"}
        </p>
      </div>
    );
  }

  if (cardKey === "history") {
    return (
      <div className="flex items-center justify-center gap-1.5 font-mono text-xs w-full">
        <span
          className={`rounded-lg border px-2 py-1.5 transition-colors ${
            !toggled
              ? "border-[#3b82f6] bg-[var(--wash)] text-[var(--brand)] font-bold"
              : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
          }`}
        >
          v1 · Issue
        </span>
        <span className="text-[var(--saffron)] font-bold">→</span>
        <span
          className={`rounded-lg border px-2 py-1.5 transition-colors ${
            toggled
              ? "border-[#3b82f6] bg-[var(--wash)] text-[var(--brand)] font-bold"
              : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
          }`}
        >
          v2 · Amend
        </span>
      </div>
    );
  }

  if (cardKey === "monitor") {
    return (
      <div className="grid grid-cols-2 gap-2 w-full font-mono text-[11px]">
        <div className="rounded-lg border border-[var(--safe-border)] bg-[var(--panel)] p-2 text-left">
          <span className="block text-[11px] text-[var(--muted)]">Witness w1</span>
          <span className="font-bold text-[var(--good)]">9de3…</span>
        </div>
        <div
          className={`rounded-lg border p-2 text-left transition-colors ${
            toggled
              ? "border-[var(--alert-border)] bg-[var(--alert)]"
              : "border-[var(--safe-border)] bg-[var(--panel)]"
          }`}
        >
          <span className="block text-[11px] text-[var(--muted)]">Witness w2</span>
          <span className={`font-bold ${toggled ? "text-[var(--danger)]" : "text-[var(--good)]"}`}>
            {toggled ? "FORK!" : "9de3…"}
          </span>
        </div>
      </div>
    );
  }

  if (cardKey === "offline") {
    return (
      <div className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] p-2.5 text-left space-y-1.5">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="font-bold text-[var(--ink)]">SW · v21</span>
          <span className="rounded bg-[var(--saffron-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--saffron)]">
            OFFLINE
          </span>
        </div>
        <p className="font-mono text-xs text-[var(--muted)] truncate">
          /trust.json cached
        </p>
      </div>
    );
  }

  // privacy
  return (
    <div className="grid grid-cols-2 gap-2 w-full font-mono text-[11px]">
      <div
        className={`rounded-lg border p-2 text-left transition-colors ${
          !toggled
            ? "border-[#3b82f6] bg-[var(--wash)]"
            : "border-[var(--line)] bg-[var(--panel)]"
        }`}
      >
        <span className="block text-[11px] text-[var(--muted)]">PUBLIC</span>
        <span className="font-bold text-[var(--brand)]">SHA-256</span>
      </div>
      <div
        className={`rounded-lg border p-2 text-left transition-colors ${
          toggled
            ? "border-[var(--safe-border)] bg-[var(--safe)]"
            : "border-[var(--line)] bg-[var(--panel)]"
        }`}
      >
        <span className="block text-[11px] text-[var(--muted)]">PRIVATE</span>
        <span className="font-bold text-[var(--good)]">Local</span>
      </div>
    </div>
  );
}

export function InteractiveFeaturesGrid() {
  const { lang } = useLanguage();
  const cards = FEATURES_I18N[lang] ?? FEATURES_I18N.en;
  const [counts, setCounts] = useState<number[]>(() => cards.map(() => 0));

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((feat, idx) => {
        const count = counts[idx];
        return (
          <TiltCard key={feat.key} maxTilt={4.5} className="h-full rounded-2xl">
            <article className="group h-full rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 flex flex-col shadow-[var(--shadow-card)] hover:border-[var(--accent-border)] hover:shadow-[var(--shadow-elevated)] motion-safe:transition-[box-shadow,border-color] motion-safe:duration-200">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--accent-border)] bg-[var(--wash)] text-[var(--brand)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105">
                <BentoIcon name={feat.key} />
              </span>

              <h3 className="mt-4 text-[17px] font-bold tracking-tight text-[var(--ink)]">
                {feat.title}
              </h3>
              <p className="mt-1.5 mb-4 text-sm leading-6 text-[var(--muted)] flex-1">
                {feat.desc}
              </p>

              {/* Locked h-[132px] interactive visual frame */}
              <div
                aria-live="polite"
                className="ps-dots h-[132px] shrink-0 grid place-items-center rounded-xl border border-[var(--line)] bg-[var(--page)] px-3 py-2 text-center overflow-hidden"
              >
                <FeatureVisual cardKey={feat.key} step={count} />
              </div>

              {feat.href ? (
                <Link
                  href={feat.href}
                  className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 self-start text-sm font-semibold text-[var(--brand)] hover:underline"
                >
                  {feat.action} →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setCounts((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)))
                  }
                  className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 self-start text-sm font-semibold text-[var(--brand)] hover:underline cursor-pointer"
                >
                  {feat.action} →
                </button>
              )}
            </article>
          </TiltCard>
        );
      })}
    </div>
  );
}
