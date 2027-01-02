"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import {
  AlertTriangleIcon,
  FileTextIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from "@/components/ui/Icons";
import { EyeIcon, LayersIcon, LockIcon } from "@/components/ui/Illustrations";
import type { Lang } from "@/lib/i18n";

interface ScenarioItem {
  id: string;
  label: string;
  icon: "lock" | "file" | "refresh" | "alert" | "eye" | "layers";
  alert: string;
  explanation: string;
  original: string;
  manipulatedPrefix: string;
  manipulatedDiff: string;
  evidence: string;
}

const SIM_COPY: Record<
  Lang,
  {
    header: string;
    badge: string;
    liveLink: string;
    stepHint: string;
    originalLabel: string;
    manipulatedLabel: string;
    placeholder: string;
    readySuffix: string;
    readyNote: string;
    evidencePrefix: string;
    simulateBtn: string;
    resetBtn: string;
    openLabBtn: string;
    scenarios: ScenarioItem[];
  }
> = {
  en: {
    header: "Tamper detection preview",
    badge: "PRESET EXAMPLE · NOT A LIVE RUN",
    liveLink: "Attack lab (needs the local demo stack) →",
    stepHint: "1. Pick a scenario  →  2. Click Simulate change",
    originalLabel: "Original logged record",
    manipulatedLabel: "After secret alteration",
    placeholder: "Click 'Simulate change' to see what gets caught",
    readySuffix: "Ready to test",
    readyNote: "Plays a preset example, not a live run. Makes no backend calls and does not alter any real records.",
    evidencePrefix: "Why it was caught:",
    simulateBtn: "Simulate change",
    resetBtn: "Reset preview",
    openLabBtn: "Attack lab (needs the local demo stack) →",
    scenarios: [
      {
        id: "tamper",
        label: "Altered Record",
        icon: "lock",
        alert: "Warning: Record does not match the public log (RECORD_TAMPERED)",
        explanation: "Someone edited the saved record after it was issued, so its code no longer matches the public log.",
        original: "Public seal code: a80b…9d91",
        manipulatedPrefix: "Edited record code: ",
        manipulatedDiff: "d91c…204b (does not match)",
        evidence: "Public log entry #17 still holds a80b…9d91",
      },
      {
        id: "delete",
        label: "Deleted Record",
        icon: "file",
        alert: "Warning: Logged record was deleted from office records (RECORD_DELETED)",
        explanation: "The department database no longer shows a record that is permanently listed in the watchdog's copy.",
        original: "Record #17 present in department records",
        manipulatedPrefix: "Department records: ",
        manipulatedDiff: "Row missing / deleted",
        evidence: "Public timestamp #18 proves record #17 existed",
      },
      {
        id: "backdate",
        label: "Backdated Record",
        icon: "refresh",
        alert: "Warning: Issue date does not match public timestamp (BACKDATED)",
        explanation: "The date written on the document is far earlier than when the record first entered the public log.",
        original: "Public timestamp: 21 Dec 2026",
        manipulatedPrefix: "Claimed issue date: ",
        manipulatedDiff: "21 Nov 2026 (-30 days)",
        evidence: "First recorded in public log on 21 Dec 2026",
      },
      {
        id: "forge",
        label: "Fake Department Seal",
        icon: "alert",
        alert: "Warning: Unrecognized department seal (BAD_ISSUER_SIGNATURE)",
        explanation: "The seal on this document does not match any registered issuing department.",
        original: "Verified seal: Revenue Dept",
        manipulatedPrefix: "Presented seal: ",
        manipulatedDiff: "Unknown / unregistered seal",
        evidence: "Department seal check rejected",
      },
      {
        id: "silent",
        label: "Hidden Rewrite",
        icon: "eye",
        alert: "Warning: Original version was overwritten instead of corrected",
        explanation: "The office silently changed the original document instead of issuing a visible corrected version.",
        original: "v1 -> v2 visible correction history",
        manipulatedPrefix: "Record v1: ",
        manipulatedDiff: "silently overwritten",
        evidence: "Original v1 seal no longer matches the office copy",
      },
      {
        id: "split",
        label: "Two Different Histories",
        icon: "layers",
        alert: "Warning: Conflicting public log versions found (SPLIT_VIEW)",
        explanation: "Two independent watchdogs were shown different public record seals at the exact same log number.",
        original: "Public seal #18 · 9de3…eedeb",
        manipulatedPrefix: "Public seal #18 · ",
        manipulatedDiff: "6e01…ab94 (conflict!)",
        evidence: "Two different seals exist for the same log number",
      },
    ],
  },
  hi: {
    header: "सिक्योरिटी सिम्युलेटर",
    badge: "पूर्व-निर्धारित उदाहरण · लाइव रन नहीं",
    liveLink: "अटैक लैब (लोकल डेमो स्टैक आवश्यक) →",
    stepHint: "1. परिदृश्य चुनें  →  2. अटैक सिम्युलेट करें",
    originalLabel: "मूल स्थिति",
    manipulatedLabel: "छेड़छाड़ के बाद स्थिति",
    placeholder: "तुलना देखने के लिए 'अटैक सिम्युलेट करें' दबाएँ",
    readySuffix: "सिम्युलेट के लिए तैयार",
    readyNote: "यह पूर्व-निर्धारित उदाहरण दिखाता है, लाइव रन नहीं। यह किसी बैकएंड को कॉल नहीं करता और कोई वास्तविक रिकॉर्ड नहीं बदलता।",
    evidencePrefix: "साक्ष्य:",
    simulateBtn: "अटैक सिम्युलेट करें",
    resetBtn: "रीसेट करें",
    openLabBtn: "अटैक लैब (लोकल डेमो स्टैक आवश्यक) →",
    scenarios: [
      {
        id: "tamper",
        label: "रिकॉर्ड छेड़छाड़",
        icon: "lock",
        alert: "फ़िंगरप्रिंट असमेल (RECORD_TAMPERED)",
        explanation: "सहेजा गया रिकॉर्ड लॉग में दर्ज सॉल्टेड फ़िंगरप्रिंट से मेल नहीं खाता।",
        original: "कमिटमेंट: a80b…9d91",
        manipulatedPrefix: "कमिटमेंट: ",
        manipulatedDiff: "d91c…204b (≠ a80b…9d91)",
        evidence: "लॉग लीफ़ #17 में a80b…9d91 दर्ज है",
      },
      {
        id: "delete",
        label: "रिकॉर्ड विलोपन",
        icon: "file",
        alert: "रिकॉर्ड गायब (RECORD_DELETED)",
        explanation: "विभाग के डेटाबेस में वह रिकॉर्ड नहीं है जो मॉनिटर के लॉग में दर्ज है।",
        original: "लीफ़ #17 विभाग DB में मौजूद",
        manipulatedPrefix: "विभाग DB: ",
        manipulatedDiff: "पंक्ति हटाई गई / गायब",
        evidence: "हस्ताक्षरित स्नैपशॉट #18 में लीफ़ #17 मौजूद है",
      },
      {
        id: "backdate",
        label: "बैकडेटिंग",
        icon: "refresh",
        alert: "तारीख़ असमेल (BACKDATED)",
        explanation: "दावा की गई तारीख़ पहले लॉग स्नैपशॉट से बहुत पुरानी है।",
        original: "स्नैपशॉट समय: 21 Dec 2026",
        manipulatedPrefix: "दावा तारीख़: ",
        manipulatedDiff: "21 Nov 2026 (-30 दिन)",
        evidence: "पहला देखा गया समावेशन: 21 Dec 2026",
      },
      {
        id: "forge",
        label: "नकली हस्ताक्षर",
        icon: "alert",
        alert: "कुंजी जांच विफल (BAD_ISSUER_SIGNATURE)",
        explanation: "प्रस्तुत हस्ताक्षर विभाग की पंजीकृत कुंजी से सत्यापित नहीं होता।",
        original: "पंजीकृत कुंजी: rev-k1",
        manipulatedPrefix: "हस्ताक्षर कुंजी: ",
        manipulatedDiff: "rogue-99 (अपंजीकृत)",
        evidence: "Ed25519 हस्ताक्षर सत्यापन अस्वीकृत",
      },
      {
        id: "silent",
        label: "चुपचाप बदलाव",
        icon: "eye",
        alert: "संस्करण लिंक गायब",
        explanation: "नई जुड़ी हुई प्रविष्टि बनाने के बजाय पुराना रिकॉर्ड सीधे बदल दिया गया।",
        original: "v1 -> v2 साइन सुधार लिंक",
        manipulatedPrefix: "रिकॉर्ड v1: ",
        manipulatedDiff: "सीधे ओवरराइट किया गया",
        evidence: "दर्ज v1 हैश लोकल प्रति से मेल नहीं खाता",
      },
      {
        id: "split",
        label: "स्प्लिट-व्यू हमला",
        icon: "layers",
        alert: "विरोधी स्नैपशॉट (SPLIT_VIEW)",
        explanation: "दो स्वतंत्र पर्यवेक्षकों को एक ही लॉग आकार पर अलग-अलग रूट हैश दिख रहे हैं।",
        original: "स्नैपशॉट #18 · 9de3…eedeb",
        manipulatedPrefix: "स्नैपशॉट #18 · ",
        manipulatedDiff: "6e01…ab94 (फ़ॉर्क)",
        evidence: "समान लॉग आकार, दो हस्ताक्षरित रूट",
      },
    ],
  },
  mr: {
    header: "सिक्युरिटी सिम्युलेटर",
    badge: "पूर्व-निश्चित उदाहरण · लाइव्ह रन नाही",
    liveLink: "अटॅक लॅब (लोकल डेमो स्टॅक आवश्यक) →",
    stepHint: "1. परिस्थिती निवडा  →  2. अटॅक सिम्युलेट करा",
    originalLabel: "मूळ स्थिती",
    manipulatedLabel: "छेडछाडीनंतरची स्थिती",
    placeholder: "तुलना पाहण्यासाठी 'अटॅक सिम्युलेट करा' दाबा",
    readySuffix: "सिम्युलेटसाठी तयार",
    readyNote: "हे पूर्व-निश्चित उदाहरण दाखवते, लाइव्ह रन नाही. हे कोणत्याही बॅकएंडला कॉल करत नाही आणि कोणत्याही खऱ्या नोंदी बदलत नाही.",
    evidencePrefix: "पुरावा:",
    simulateBtn: "अटॅक सिम्युलेट करा",
    resetBtn: "रीसेट करा",
    openLabBtn: "अटॅक लॅब (लोकल डेमो स्टॅक आवश्यक) →",
    scenarios: [
      {
        id: "tamper",
        label: "नोंदीत छेडछाड",
        icon: "lock",
        alert: "फिंगरप्रिंट विसंगती (RECORD_TAMPERED)",
        explanation: "साठवलेली नोंद लॉगमधील सॉल्टेड फिंगरप्रिंटशी जुळत नाही.",
        original: "कमिटमेंट: a80b…9d91",
        manipulatedPrefix: "कमिटमेंट: ",
        manipulatedDiff: "d91c…204b (≠ a80b…9d91)",
        evidence: "लॉग लीफ #17 मध्ये a80b…9d91 आहे",
      },
      {
        id: "delete",
        label: "नोंद हटवणे",
        icon: "file",
        alert: "नोंद गहाळ (RECORD_DELETED)",
        explanation: "विभागाच्या डेटाबेसमध्ये ती नोंद नाही जी मॉनिटरच्या लॉगमध्ये नोंदवलेली आहे.",
        original: "लीफ #17 विभाग DB मध्ये आहे",
        manipulatedPrefix: "विभाग DB: ",
        manipulatedDiff: "ओळ हटवली / गहाळ",
        evidence: "स्वाक्षरी केलेल्या स्नॅपशॉट #18 मध्ये लीफ #17 आहे",
      },
      {
        id: "backdate",
        label: "बॅकडेटिंग",
        icon: "refresh",
        alert: "तारीख विसंगती (BACKDATED)",
        explanation: "दावा केलेली तारीख पहिल्या लॉग स्नॅपशॉटच्या आधीची आहे.",
        original: "स्नॅपशॉट वेळ: 21 Dec 2026",
        manipulatedPrefix: "दावा तारीख: ",
        manipulatedDiff: "21 Nov 2026 (-30 दिवस)",
        evidence: "प्रथम पाहिलेला समावेश: 21 Dec 2026",
      },
      {
        id: "forge",
        label: "बनावट स्वाक्षरी",
        icon: "alert",
        alert: "की तपासणी अयशस्वी (BAD_ISSUER_SIGNATURE)",
        explanation: "दिलेली स्वाक्षरी विभागाच्या नोंदणीकृत कीने वैध ठरत नाही.",
        original: "नोंदणीकृत की: rev-k1",
        manipulatedPrefix: "स्वाक्षरी की: ",
        manipulatedDiff: "rogue-99 (अनोंदणीकृत)",
        evidence: "Ed25519 स्वाक्षरी पडताळणी नाकारली",
      },
      {
        id: "silent",
        label: "गुपचूप दुरुस्ती",
        icon: "eye",
        alert: "आवृत्ती लिंक गहाळ",
        explanation: "नवीन जोडलेली नोंद तयार करण्याऐवजी जुनी नोंद थेट बदलली गेली.",
        original: "v1 -> v2 साइन दुरुस्ती लिंक",
        manipulatedPrefix: "नोंद v1: ",
        manipulatedDiff: "थेट ओव्हरराइट केली",
        evidence: "नोंदवलेला v1 हॅश लोकल प्रतीशी जुळत नाही",
      },
      {
        id: "split",
        label: "स्प्लिट-व्यू हल्ला",
        icon: "layers",
        alert: "विसंगत स्नॅपशॉट (SPLIT_VIEW)",
        explanation: "दोन स्वतंत्र निरीक्षकांना एकाच लॉग आकारावर वेगळे रूट हॅश दिसतात.",
        original: "स्नॅपशॉट #18 · 9de3…eedeb",
        manipulatedPrefix: "स्नॅपशॉट #18 · ",
        manipulatedDiff: "6e01…ab94 (फॉर्क)",
        evidence: "समान लॉग आकार, दोन स्वाक्षरी केलेले रूट",
      },
    ],
  },
};

function ScenarioIcon({ name, size = 16 }: { name: string; size?: number }) {
  if (name === "file") return <FileTextIcon size={size} />;
  if (name === "refresh") return <RefreshIcon size={size} />;
  if (name === "eye") return <EyeIcon size={size} />;
  if (name === "layers") return <LayersIcon size={size} />;
  if (name === "lock") return <LockIcon size={size} />;
  return <AlertTriangleIcon size={size} />;
}

export function SecuritySimulator() {
  const { lang } = useLanguage();
  const c = SIM_COPY[lang] ?? SIM_COPY.en;
  const [tab, setTab] = useState(0);
  const [simulated, setSimulated] = useState(-1);
  const active = simulated === tab;
  const sc = c.scenarios[tab];

  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-card)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] bg-[var(--page)] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="flex items-center gap-2 font-semibold text-[var(--ink)]">
            <AlertTriangleIcon size={18} className="text-[var(--saffron)]" />
            {c.header}
          </span>
          <span className="hidden sm:inline font-mono text-xs text-[var(--muted)]">
            {c.stepHint}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[var(--wash)] border border-[var(--accent-border)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--brand)]">
            {c.badge}
          </span>
          <Link
            href="/attack"
            className="text-xs font-semibold text-[var(--brand)] underline underline-offset-4 hover:text-[var(--ink)]"
          >
            {c.liveLink}
          </Link>
        </div>
      </div>

      <div
        role="group"
        aria-label="Simulated attack scenarios"
        className="flex flex-wrap gap-2 border-b border-[var(--line)] p-4 sm:px-5 bg-[var(--page)]"
      >
        {c.scenarios.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === tab}
            onClick={() => {
              setTab(i);
              setSimulated(-1);
            }}
            className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-all duration-150 cursor-pointer active:scale-[0.97] ${
              i === tab
                ? "border-[var(--brand-cta)] bg-[var(--brand-cta)] text-white shadow-sm"
                : "border-[var(--line-strong)] bg-[var(--panel)] text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]"
            }`}
          >
            <ScenarioIcon name={s.icon} size={15} />
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <ScenarioIcon name={sc.icon} size={16} />
              {c.originalLabel}
            </p>
            <p className="mt-2.5 font-mono text-sm text-[var(--text-secondary)] break-words">
              {sc.original}
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 transition-colors ${
              active
                ? "border-[var(--alert-border)] bg-[var(--page)] text-[var(--ink)]"
                : "border-[var(--line)] bg-[var(--page)] text-[var(--ink)]"
            }`}
          >
            <p className={`flex items-center gap-2 text-sm font-semibold ${active ? "text-[var(--danger)]" : ""}`}>
              {active ? <AlertTriangleIcon size={16} /> : <ScenarioIcon name={sc.icon} size={16} />}
              {c.manipulatedLabel}
            </p>
            <p className="mt-2.5 font-mono text-sm break-words">
              {active ? (
                <>
                  <span className="text-[var(--muted)]">{sc.manipulatedPrefix}</span>
                  <mark className="rounded bg-[var(--alert)] px-1.5 py-0.5 font-semibold text-[var(--danger)] border border-[var(--alert-border)]">
                    {sc.manipulatedDiff}
                  </mark>
                </>
              ) : (
                <span className="text-[var(--muted)]">{c.placeholder}</span>
              )}
            </p>
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-4 transition-colors ${
            active
              ? "border-[var(--alert-border)] bg-[var(--alert)] text-[var(--danger)]"
              : "border-[var(--line)] bg-[var(--soft)] text-[var(--text-secondary)]"
          }`}
        >
          <p className="flex items-center gap-2 font-semibold">
            {active ? <AlertTriangleIcon size={18} /> : <ShieldCheckIcon size={18} className="text-[var(--good)]" />}
            <span>{active ? sc.alert : `${sc.label} · ${c.readySuffix}`}</span>
          </p>
          <p className="mt-1.5 text-sm leading-6">
            {active ? sc.explanation : c.readyNote}
          </p>
          {active ? (
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold">
              {c.evidencePrefix} {sc.evidence}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setSimulated(tab)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] active:scale-[0.98] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-all shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
          >
            <AlertTriangleIcon size={16} />
            <span>{c.simulateBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => setSimulated(-1)}
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] active:scale-[0.98] text-[var(--ink)] text-sm font-semibold cursor-pointer transition-all"
          >
            {c.resetBtn}
          </button>
          <Link
            href="/attack"
            className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--soft)] hover:bg-[var(--hover)] text-[var(--ink)] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
          >
            {c.openLabBtn}
          </Link>
        </div>
      </div>
    </div>
  );
}
