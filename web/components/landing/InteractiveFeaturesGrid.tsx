"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import {
  CameraIcon,
  FileTextIcon,
  RefreshIcon,
  WifiOffIcon,
} from "@/components/ui/Icons";
import { EyeIcon, LockIcon } from "@/components/ui/Illustrations";
import type { Lang } from "@/lib/i18n";
import { TiltCard } from "./TiltCard";

type CardKey =
  | "qr"
  | "tamper"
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
      title: "Check Any QR Code",
      desc: "Scan the QR code or upload the proof file to check a record right on your phone.",
      action: "Open verifier",
      href: "/verify",
    },
    {
      key: "tamper",
      title: "Catch Silent Edits",
      desc: "Even changing a single digit changes the record's fingerprint and flags a mismatch.",
      action: "Try an edit",
    },
    {
      key: "history",
      title: "Track Every Update",
      desc: "Corrections add a new linked version — old records are never quietly overwritten.",
      action: "Next version",
    },
    {
      key: "monitor",
      title: "Independent Watchdog",
      desc: "Separate checkers keep their own copy and alert if anyone tries to show two versions.",
      action: "Simulate mismatch",
    },
    {
      key: "offline",
      title: "Works Without Internet",
      desc: "After opening once, you can check proofs in airplane mode with zero network calls.",
      action: "Open verifier",
      href: "/verify",
    },
    {
      key: "privacy",
      title: "Keeps Data Private",
      desc: "Only a scrambled fingerprint is public — names, amounts, and documents stay private.",
      action: "Switch view",
    },
  ],
  hi: [
    {
      key: "qr",
      title: "कोई भी QR कोड जांचें",
      desc: "अपने फ़ोन पर सीधे रिकॉर्ड जांचने के लिए QR स्कैन करें या प्रूफ़ फ़ाइल अपलोड करें।",
      action: "वेरिफायर खोलें",
      href: "/verify",
    },
    {
      key: "tamper",
      title: "चुपचाप बदलाव पकड़ें",
      desc: "एक भी अंक बदलने पर रिकॉर्ड का फ़िंगरप्रिंट बदल जाता है और असमेल दिखता है।",
      action: "बदलाव देखें",
    },
    {
      key: "history",
      title: "हर अपडेट का रिकॉर्ड",
      desc: "सुधार एक नया जुड़ा संस्करण जोड़ते हैं — पुरानी नोंदे चुपचाप मिटाई नहीं जातीं।",
      action: "अगला संस्करण",
    },
    {
      key: "monitor",
      title: "स्वतंत्र निगरानी",
      desc: "अलग जांचकर्ता अपनी प्रति रखते हैं और दो अलग संस्करण दिखने पर अलर्ट देते हैं।",
      action: "असमेल देखें",
    },
    {
      key: "offline",
      title: "इंटरनेट के बिना चले",
      desc: "एक बार खुलने के बाद बिना नेटवर्क के भी प्रूफ़ जांचे जा सकते हैं।",
      action: "वेरिफायर खोलें",
      href: "/verify",
    },
    {
      key: "privacy",
      title: "निजी डेटा गोपनीय",
      desc: "सार्वजनिक लॉग में केवल फ़िंगरप्रिंट होता है — नाम या दस्तावेज़ निजी रहते हैं।",
      action: "दृश्य बदलें",
    },
  ],
  mr: [
    {
      key: "qr",
      title: "कोणताही QR कोड तपासा",
      desc: "थेट फोनवर नोंद तपासण्यासाठी QR स्कॅन करा किंवा प्रूफ फाइल अपलोड करा.",
      action: "वेरिफायर उघडा",
      href: "/verify",
    },
    {
      key: "tamper",
      title: "गुपचूप बदल पकडा",
      desc: "एक अंक जरी बदलला तरी फिंगरप्रिंट बदलतो आणि लगेच विसंगती दिसते.",
      action: "बदल पहा",
    },
    {
      key: "history",
      title: "प्रत्येक अपडेटची नोंद",
      desc: "दुरुस्ती नवीन जोडलेली आवृत्ती तयार करते — जुन्या नोंदी खोडल्या जात नाहीत.",
      action: "पुढील आवृत्ती",
    },
    {
      key: "monitor",
      title: "स्वतंत्र पहारा",
      desc: "वेगळे तपासक स्वतःची प्रत ठेवतात आणि दोन वेगळ्या आवृत्त्या दिसल्यास अलर्ट देतात.",
      action: "विसंगती पहा",
    },
    {
      key: "offline",
      title: "इंटरनेटशिवाय चालते",
      desc: "एकदा उघडल्यावर नेटवर्कशिवायही पुरावे तपासता येतात.",
      action: "वेरिफायर उघडा",
      href: "/verify",
    },
    {
      key: "privacy",
      title: "वैयक्तिक माहिती खाजगी",
      desc: "सार्वजनिक लॉगमध्ये फक्त फिंगरप्रिंट असतो — नावे व कागदपत्रे खाजगी राहतात.",
      action: "दृश्य बदला",
    },
  ],
};

function BentoIcon({ name }: { name: CardKey }) {
  if (name === "qr") return <CameraIcon size={18} />;
  if (name === "tamper") return <LockIcon size={18} />;
  if (name === "history") return <RefreshIcon size={18} />;
  if (name === "monitor") return <EyeIcon size={18} />;
  if (name === "offline") return <WifiOffIcon size={18} />;
  return <FileTextIcon size={18} />;
}

/** Plain-language interactive mini-visuals with zero crypto jargon. */
function FeatureVisual({ cardKey, step }: { cardKey: CardKey; step: number }) {
  const toggled = step % 2 === 1;

  if (cardKey === "qr") {
    return (
      <div className="flex items-center gap-3 w-full max-w-[210px] rounded-xl border border-[var(--line)] bg-[var(--panel)] p-2.5 shadow-sm">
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
          <p className="font-mono text-xs font-bold text-[var(--good)]">QR VERIFIED</p>
          <p className="text-xs text-[var(--muted)]">Matches log</p>
          <span className="mt-1 inline-block rounded bg-[var(--safe)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--good)]">
            No edits found
          </span>
        </div>
      </div>
    );
  }

  if (cardKey === "tamper") {
    return (
      <div className="w-full space-y-1.5 text-left font-mono text-xs">
        <div className="flex items-center justify-between rounded-lg border border-[var(--safe-border)] bg-[var(--safe)] px-2.5 py-1.5 text-[var(--good)]">
          <span>ORIGINAL</span>
          <span className="font-semibold">₹3,20,000 ✓</span>
        </div>
        <div
          className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 transition-colors ${
            toggled
              ? "border-[var(--alert-border)] bg-[var(--alert)] text-[var(--danger)]"
              : "border-[var(--line)] bg-[var(--panel)] text-[var(--ink)]"
          }`}
        >
          <span>{toggled ? "EDITED" : "CHECKED"}</span>
          <span className="font-semibold">{toggled ? "₹1,20,000 ≠" : "₹3,20,000 ✓"}</span>
        </div>
      </div>
    );
  }

  if (cardKey === "history") {
    return (
      <div className="flex items-center justify-center gap-2 text-xs w-full">
        <span
          className={`rounded-lg border px-2.5 py-2 transition-colors ${
            !toggled
              ? "border-[#3b82f6] bg-[var(--wash)] text-[var(--brand)] font-bold"
              : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
          }`}
        >
          v1 · Issued
        </span>
        <span className="text-[var(--saffron)] font-bold">→</span>
        <span
          className={`rounded-lg border px-2.5 py-2 transition-colors ${
            toggled
              ? "border-[#3b82f6] bg-[var(--wash)] text-[var(--brand)] font-bold"
              : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)]"
          }`}
        >
          v2 · Updated
        </span>
      </div>
    );
  }

  if (cardKey === "monitor") {
    return (
      <div className="grid grid-cols-2 gap-2 w-full text-xs">
        <div className="rounded-lg border border-[var(--safe-border)] bg-[var(--panel)] p-2.5 text-left">
          <span className="block text-[11px] text-[var(--muted)]">Checker 1</span>
          <span className="font-bold text-[var(--good)]">Matches</span>
        </div>
        <div
          className={`rounded-lg border p-2.5 text-left transition-colors ${
            toggled
              ? "border-[var(--alert-border)] bg-[var(--alert)]"
              : "border-[var(--safe-border)] bg-[var(--panel)]"
          }`}
        >
          <span className="block text-[11px] text-[var(--muted)]">Checker 2</span>
          <span className={`font-bold ${toggled ? "text-[var(--danger)]" : "text-[var(--good)]"}`}>
            {toggled ? "Mismatch!" : "Matches"}
          </span>
        </div>
      </div>
    );
  }

  if (cardKey === "offline") {
    return (
      <div className="w-full max-w-[200px] rounded-xl border border-[var(--line)] bg-[var(--panel)] p-3 text-left space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--ink)]">Saved on phone</span>
          <span className="rounded bg-[var(--saffron-soft)] px-1.5 py-0.5 text-[11px] font-bold text-[var(--saffron)]">
            Offline
          </span>
        </div>
        <p className="text-xs text-[var(--muted)]">No internet required</p>
      </div>
    );
  }

  // privacy
  return (
    <div className="grid grid-cols-2 gap-2 w-full text-xs">
      <div
        className={`rounded-lg border p-2.5 text-left transition-colors ${
          !toggled
            ? "border-[#3b82f6] bg-[var(--wash)]"
            : "border-[var(--line)] bg-[var(--panel)]"
        }`}
      >
        <span className="block text-[11px] text-[var(--muted)]">Public log</span>
        <span className="font-bold text-[var(--brand)]">Fingerprint</span>
      </div>
      <div
        className={`rounded-lg border p-2.5 text-left transition-colors ${
          toggled
            ? "border-[var(--safe-border)] bg-[var(--safe)]"
            : "border-[var(--line)] bg-[var(--panel)]"
        }`}
      >
        <span className="block text-[11px] text-[var(--muted)]">Private</span>
        <span className="font-bold text-[var(--good)]">Office copy</span>
      </div>
    </div>
  );
}

export function InteractiveFeaturesGrid() {
  const { lang } = useLanguage();
  const cards = FEATURES_I18N[lang] ?? FEATURES_I18N.en;
  const [counts, setCounts] = useState<number[]>(() => cards.map(() => 0));

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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

              {/* Locked h-[120px] interactive visual frame */}
              <div
                aria-live="polite"
                className="ps-dots h-[120px] shrink-0 grid place-items-center rounded-xl border border-[var(--line)] bg-[var(--page)] px-3 py-2 text-center overflow-hidden"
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
