"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import type { Lang } from "@/lib/i18n";
import {
  AlertTriangleIcon,
  BridgeMarkIcon,
  CameraIcon,
  CheckIcon,
  FileTextIcon,
  RefreshIcon,
  ShieldCheckIcon,
  UploadIcon,
  WifiOffIcon,
} from "@/components/ui/Icons";
import { LayersIcon, LockIcon } from "@/components/ui/Illustrations";

type PhoneScreen =
  | "home"
  | "scan"
  | "checking"
  | "success"
  | "failure"
  | "offline"
  | "history"
  | "settings";

type PhoneLang = "English" | "हिन्दी" | "मराठी";

interface PhoneEntry {
  id: string;
  result: "success" | "failure" | "offline";
  date: string;
}

const SAMPLE_ID = "PS-DEMO-1024";

const PHONE_LABELS: Record<PhoneLang, [string, string, string, string, string, string]> = {
  English: ["Home", "Scan", "History", "Settings", "Check a record", "Scan QR code"],
  "हिन्दी": ["होम", "स्कैन", "इतिहास", "सेटिंग्स", "रिकॉर्ड जांचें", "QR कोड स्कैन करें"],
  "मराठी": ["मुख्य", "स्कॅन", "इतिहास", "सेटिंग्ज", "नोंद तपासा", "QR कोड स्कॅन करा"],
};

const RESULT_LABELS: Record<PhoneEntry["result"], string> = {
  success: "Verified in demo",
  failure: "Could not verify",
  offline: "Offline preview",
};

const CHECKS = [
  "Record fingerprint match",
  "Issuer signature",
  "Merkle inclusion proof",
  "Signed log snapshot",
] as const;

/**
 * Interactive Phone UI preview inspired by Figma Make (`code/src/App.tsx`),
 * adapted to Pramansetu's Light & Dark CSS variables and honesty copy rules.
 */
const MOBILE_OUTER_COPY: Record<
  Lang,
  {
    eyebrow: string;
    title: string;
    desc: string;
    cta: string;
    tabs: Record<"scan" | "success" | "failure" | "offline" | "history" | "home", string>;
  }
> = {
  en: {
    eyebrow: "Mobile app preview",
    title: "Public proof. In your pocket.",
    desc: "Scan a QR code, inspect each cryptographic check, revisit recent verifications, or test offline mode with a cached log snapshot — all right inside the phone preview.",
    cta: "Open full verifier →",
    tabs: {
      scan: "Scanner",
      success: "Verified",
      failure: "Mismatch",
      offline: "Offline",
      history: "History",
      home: "Home",
    },
  },
  hi: {
    eyebrow: "मोबाइल ऐप प्रीव्यू",
    title: "सार्वजनिक प्रमाण। आपकी जेब में।",
    desc: "QR कोड स्कैन करें, हर क्रिप्टोग्राफिक जांच देखें, हाल के सत्यापन देखें या कैश्ड लॉग स्नैपशॉट के साथ ऑफ़लाइन मोड आज़माएँ।",
    cta: "पूरा वेरिफायर खोलें →",
    tabs: {
      scan: "स्कैनर",
      success: "सत्यापित",
      failure: "असमेल",
      offline: "ऑफ़लाइन",
      history: "इतिहास",
      home: "होम",
    },
  },
  mr: {
    eyebrow: "मोबाईल अ‍ॅप प्रीव्ह्यू",
    title: "सार्वजनिक पुरावा. तुमच्या खिशात.",
    desc: "QR कोड स्कॅन करा, प्रत्येक क्रिप्टोग्राफिक तपासणी पहा, अलीकडील पडताळण्या पहा किंवा कॅश्ड स्नॅपशॉटसह ऑफलाइन मोड तपासा.",
    cta: "पूर्ण वेरिफायर उघडा →",
    tabs: {
      scan: "स्कॅनर",
      success: "सत्यापित",
      failure: "विसंगती",
      offline: "ऑफलाइन",
      history: "इतिहास",
      home: "मुख्य",
    },
  },
};

export function MobileAppPreview() {
  const { lang: appLang } = useLanguage();
  const mc = MOBILE_OUTER_COPY[appLang] ?? MOBILE_OUTER_COPY.en;
  const [screen, setScreen] = useState<PhoneScreen>("scan");
  const [lang, setLang] = useState<PhoneLang>("English");
  const [flashlight, setFlashlight] = useState(false);
  const [progress, setProgress] = useState(0);
  const [lookup, setLookup] = useState("");
  const [activeEntry, setActiveEntry] = useState<PhoneEntry>({
    id: SAMPLE_ID,
    result: "success",
    date: "Sample entry",
  });
  const [history, setHistory] = useState<PhoneEntry[]>([
    { id: SAMPLE_ID, result: "success", date: "Sample" },
  ]);
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    scrollerRef.current?.scrollTo(0, 0);
  }, [screen]);

  useEffect(() => {
    if (screen !== "checking") return;
    setProgress(0);
    const timer = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 4) {
          window.clearInterval(timer);
          return 4;
        }
        return p + 1;
      });
    }, 320);
    return () => window.clearInterval(timer);
  }, [screen]);

  const labels = PHONE_LABELS[lang];

  function startCheck(id: string, result: PhoneEntry["result"]) {
    const next: PhoneEntry = {
      id: id.trim().toUpperCase() || SAMPLE_ID,
      result,
      date: "Just now",
    };
    setActiveEntry(next);
    setHistory((h) => [next, ...h.slice(0, 5)]);
    setScreen("checking");
  }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
      {/* Left explanation & screen switcher */}
      <div className="space-y-5">
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--saffron-border)] bg-[var(--saffron-soft)] px-3.5 py-1 text-[13px] font-bold uppercase tracking-[0.06em] text-[var(--saffron)]">
          <span className="size-1.5 rounded-full bg-[var(--saffron)]" aria-hidden="true" />
          {mc.eyebrow}
        </span>

        <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.08] tracking-[-.04em] text-[var(--ink)]">
          {mc.title}
        </h2>

        <p className="text-base sm:text-lg leading-7 text-[var(--muted)] prose-measure">
          {mc.desc}
        </p>

        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Switch phone preview screen">
          {(["scan", "success", "failure", "offline", "history", "home"] as const).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={screen === id}
              onClick={() => {
                if (id === "success") {
                  setActiveEntry({ id: SAMPLE_ID, result: "success", date: "Sample entry" });
                } else if (id === "failure") {
                  setActiveEntry({ id: "UNKNOWN-DEMO", result: "failure", date: "Just now" });
                } else if (id === "offline") {
                  setActiveEntry({ id: SAMPLE_ID, result: "offline", date: "Cached" });
                }
                setScreen(id);
              }}
              className={`min-h-[42px] px-2 sm:px-3 py-2 rounded-xl border text-xs sm:text-sm font-semibold text-center cursor-pointer transition-all active:scale-[0.98] ${
                screen === id
                  ? "border-[var(--accent-border)] bg-[var(--wash)] text-[var(--brand)]"
                  : "border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--soft)]"
              }`}
            >
              {mc.tabs[id]}
            </button>
          ))}
        </div>

        <div className="pt-1 flex flex-wrap gap-3">
          <Link
            href="/verify"
            className="min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] active:scale-[0.98] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_2px_6px_rgba(37,99,235,0.25)] transition-all"
          >
            <ShieldCheckIcon size={18} />
            <span>{mc.cta}</span>
          </Link>
        </div>
      </div>

      <div className="relative flex justify-center overflow-x-clip">
        <div
          aria-hidden="true"
          className="ps-glow-breathe pointer-events-none absolute -inset-4 -z-10 rounded-[48px] bg-[var(--brand-cta)]/14 blur-3xl"
        />
        <div
          className="ps-phone-3d mx-auto w-full max-w-[360px] rounded-[38px] border-[6px] border-[#1e293b] ring-1 ring-white/15 bg-[var(--page)] shadow-[0_32px_74px_-22px_rgba(0,0,0,0.68)]"
          lang={lang === "English" ? "en" : lang === "हिन्दी" ? "hi" : "mr"}
        >
        <div className="flex h-[630px] flex-col overflow-hidden rounded-[31px] text-[var(--ink)]">
          {/* Status bar */}
          <div className="flex h-8 shrink-0 items-center justify-between px-5 pt-1 text-xs font-bold bg-[var(--panel)]">
            <span>9:41</span>
            <span className="h-2.5 w-16 rounded-full bg-[#1e293b]" aria-hidden="true" />
            <WifiOffIcon size={13} className="text-[var(--muted)]" />
          </div>

          {/* App header */}
          <div className="flex shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--panel)] px-4 py-2.5">
            <span className="inline-flex items-center gap-2 text-sm font-bold tracking-tight">
              <BridgeMarkIcon size={24} />
              <span>
                Praman<span className="text-[var(--brand)]">Setu</span>
              </span>
            </span>
            <span className="rounded bg-[var(--wash)] px-2 py-0.5 font-mono text-xs font-bold text-[var(--brand)]">
              DEMO
            </span>
          </div>

          {/* Screen viewport */}
          <div
            ref={scrollerRef}
            className="min-h-0 flex-1 space-y-4 overflow-y-auto bg-[var(--page)] p-4"
          >
            {screen === "home" ? (
              <>
                <div className="rounded-2xl border border-white/10 bg-linear-to-br from-[#13233d] to-[#0b1628] p-4 text-white space-y-2.5">
                  <ShieldCheckIcon size={26} className="text-[#93c5fd]" />
                  <h3 className="text-xl font-bold text-white">{labels[4]}</h3>
                  <p className="text-xs leading-5 text-[#c9daf3]">
                    Public verification. No account needed.
                  </p>
                  <button
                    type="button"
                    onClick={() => setScreen("scan")}
                    className="w-full min-h-[42px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CameraIcon size={16} />
                    <span>{labels[5]}</span>
                  </button>
                </div>

                <form
                  className="space-y-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    startCheck(
                      lookup,
                      lookup.trim().toUpperCase() === SAMPLE_ID ? "success" : "failure",
                    );
                  }}
                >
                  <label htmlFor="phone-lookup-id" className="block text-xs font-semibold">
                    Look up sample ID
                  </label>
                  <input
                    id="phone-lookup-id"
                    value={lookup}
                    onChange={(e) => setLookup(e.target.value)}
                    placeholder={SAMPLE_ID}
                    className="w-full min-h-[40px] rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 text-sm font-mono text-[var(--ink)] placeholder:text-[var(--muted)]"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 min-h-[40px] rounded-lg bg-[#2563eb] text-white text-xs font-semibold cursor-pointer"
                    >
                      Check
                    </button>
                    <button
                      type="button"
                      onClick={() => setLookup(SAMPLE_ID)}
                      className="min-h-[40px] px-3 rounded-lg border border-[var(--line)] bg-[var(--panel)] text-xs font-semibold cursor-pointer"
                    >
                      Sample ID
                    </button>
                  </div>
                </form>
              </>
            ) : null}

            {screen === "scan" ? (
              <>
                <h3 className="text-lg font-bold">{labels[5]}</h3>
                <div
                  className={`relative grid h-38 place-items-center rounded-2xl transition-colors ${
                    flashlight ? "bg-[#294c7a]" : "bg-[#0b1628]"
                  }`}
                >
                  <div className="relative size-28 rounded-2xl border-2 border-[#60a5fa] text-[#93c5fd] grid place-items-center">
                    <CameraIcon size={38} />
                  </div>
                </div>
                <p className="text-xs leading-5 text-[var(--muted)]">
                  Visual preview only. Tap below to run a synthetic QR check.
                </p>
                <div className="space-y-2">
                  <button
                    type="button"
                    aria-pressed={flashlight}
                    onClick={() => setFlashlight((v) => !v)}
                    className="w-full min-h-[42px] rounded-lg border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-sm font-semibold cursor-pointer"
                  >
                    Flashlight: {flashlight ? "On" : "Off"}
                  </button>
                  <button
                    type="button"
                    onClick={() => startCheck(SAMPLE_ID, "success")}
                    className="w-full min-h-[42px] rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheckIcon size={16} />
                    <span>Scan sample QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => startCheck("TAMPERED-FILE.json", "failure")}
                    className="w-full min-h-[42px] rounded-lg border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <UploadIcon size={15} />
                    <span>Simulate tampered file</span>
                  </button>
                </div>
              </>
            ) : null}

            {screen === "checking" ? (
              <div className="space-y-4">
                <h3 className="text-lg font-bold">Checking proof locally</h3>
                <p className="text-xs text-[var(--muted)]" aria-live="polite">
                  {progress} of 4 checks complete
                </p>
                <progress
                  value={progress}
                  max={4}
                  className="h-2 w-full accent-[#2563eb]"
                />
                <div className="space-y-2">
                  {CHECKS.map((label, i) => (
                    <div
                      key={label}
                      className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-2.5 flex items-center justify-between text-xs font-medium"
                    >
                      <span>{label}</span>
                      {progress > i ? (
                        activeEntry.result === "failure" ? (
                          <AlertTriangleIcon size={15} className="text-[var(--danger)]" />
                        ) : (
                          <CheckIcon size={15} className="text-[var(--good)]" />
                        )
                      ) : (
                        <RefreshIcon size={14} className="text-[var(--muted)]" />
                      )}
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={progress < 4}
                  onClick={() => setScreen(activeEntry.result)}
                  className="w-full min-h-[42px] rounded-lg bg-[#2563eb] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
                >
                  View result
                </button>
              </div>
            ) : null}

            {screen === "success" || screen === "failure" || screen === "offline" ? (
              <div className="space-y-3">
                <div
                  className={`rounded-2xl border border-[var(--line)] p-4 ${
                    screen === "success"
                      ? "bg-[var(--safe)] text-[var(--good)]"
                      : screen === "offline"
                        ? "bg-[var(--wash)] text-[var(--brand)]"
                        : "bg-[var(--alert)] text-[var(--danger)]"
                  }`}
                >
                  {screen === "success" ? (
                    <ShieldCheckIcon size={26} />
                  ) : screen === "offline" ? (
                    <WifiOffIcon size={26} />
                  ) : (
                    <AlertTriangleIcon size={26} />
                  )}
                  <h3 className="mt-2 text-lg font-bold">
                    {RESULT_LABELS[screen]}
                  </h3>
                  <p className="mt-1 text-xs leading-5">
                    {screen === "success"
                      ? "Matches its signed snapshot and has not changed since it was logged."
                      : screen === "offline"
                        ? "Checked against a cached snapshot. Reconnect to check for newer updates."
                        : "Fingerprint or proof did not match the trusted log snapshot."}
                  </p>
                </div>

                <div className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--panel)]">
                  {CHECKS.map((label, i) => {
                    const failed = screen === "failure";
                    const cached = screen === "offline" && i === 3;
                    return (
                      <div
                        key={label}
                        className="px-3 py-2 flex items-center justify-between text-xs"
                      >
                        <span>{label}</span>
                        <span
                          className={`font-semibold ${
                            failed
                              ? "text-[var(--danger)]"
                              : cached
                                ? "text-[var(--muted)]"
                                : "text-[var(--good)]"
                          }`}
                        >
                          {failed ? "Failed" : cached ? "Cached" : "Pass"}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setScreen("scan")}
                  className="w-full min-h-[40px] rounded-lg border border-[var(--line)] bg-[var(--panel)] text-xs font-semibold cursor-pointer"
                >
                  Check another record
                </button>
              </div>
            ) : null}

            {screen === "history" ? (
              <div className="space-y-2.5">
                <h3 className="text-lg font-bold">{labels[2]}</h3>
                {history.map((item, i) => (
                  <button
                    key={`${item.id}-${i}`}
                    type="button"
                    onClick={() => {
                      setActiveEntry(item);
                      setScreen(item.result);
                    }}
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] p-3 text-left flex items-center gap-3 cursor-pointer"
                  >
                    <FileTextIcon size={17} className="text-[var(--brand)] shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-xs font-semibold truncate">{item.id}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {RESULT_LABELS[item.result]} · {item.date}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}

            {screen === "settings" ? (
              <div className="space-y-3">
                <h3 className="text-lg font-bold">{labels[3]}</h3>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[var(--muted)]">App language</p>
                  {(["English", "हिन्दी", "मराठी"] as const).map((l) => (
                    <button
                      key={l}
                      type="button"
                      aria-pressed={lang === l}
                      onClick={() => setLang(l)}
                      className={`w-full min-h-[40px] px-3 rounded-lg border text-sm font-semibold flex items-center justify-between cursor-pointer ${
                        lang === l
                          ? "border-[#60a5fa] bg-[var(--wash)] text-[var(--brand)]"
                          : "border-[var(--line)] bg-[var(--panel)]"
                      }`}
                    >
                      <span>{l}</span>
                      {lang === l ? <CheckIcon size={15} /> : null}
                    </button>
                  ))}
                </div>
                <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-3 text-xs leading-5 text-[var(--muted)] space-y-1">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--ink)]">
                    <LockIcon size={14} /> Privacy first
                  </span>
                  <p>Files stay on your device and are never uploaded in this prototype.</p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bottom tab bar */}
          <nav
            aria-label="Phone preview navigation"
            className="grid shrink-0 grid-cols-4 border-t border-[var(--line)] bg-[var(--panel)] px-1 py-1.5"
          >
            {(
              [
                ["home", labels[0], LayersIcon],
                ["scan", labels[1], CameraIcon],
                ["history", labels[2], FileTextIcon],
                ["settings", labels[3], ShieldCheckIcon],
              ] as const
            ).map(([id, label, TabIcon]) => {
              const active = screen === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setScreen(id)}
                  className={`flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    active ? "bg-[var(--wash)] text-[var(--brand)]" : "text-[var(--muted)]"
                  }`}
                >
                  <TabIcon size={16} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={() => setScreen("home")}
            className="sr-only"
          >
            Reset phone
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
