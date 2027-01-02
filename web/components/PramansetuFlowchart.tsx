"use client";

import React, { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { Lang } from "@/lib/i18n";

type FlowMode = "normal" | "tamper";

const FLOW_COPY: Record<
  Lang,
  {
    normalHint: string;
    tamperHint: string;
    normalTab: string;
    tamperTab: string;
    laneTitle: string;
    step1Title: string;
    step1SubNormal: string;
    step1SubTamper: string;
    step1TagNormal: string;
    step1TagTamper: string;
    step1CodeNormal: string;
    step1CodeTamper: string;
    arrow1Normal: string;
    arrow1Tamper: string;
    step2Tag: string;
    step2Title: string;
    step2Sub: string;
    step2Code: string;
    step3Tag: string;
    step3Title: string;
    step3Sub: string;
    step3CodeNormal: string;
    step3CodeTamper: string;
    arrow3: string;
    step4Tag: string;
    step4Title: string;
    step4Sub: string;
    step4Code: string;
    checkNote: string;
    decisionL1: string;
    decisionL2: string;
    noLabel: string;
    yesLabel: string;
    failTitle: string;
    failSub: string;
    okTitle: string;
    okSub: string;
    bottomCaption: string;
    stages: Array<{ id: string; actor: string; action: string; detail: string; output: string }>;
  }
> = {
  en: {
    normalHint: "Showing the normal journey from a government office desk to a quick check on your phone.",
    tamperHint: "Showing what happens if someone secretly edits a record, deletes a row, or rewrites history.",
    normalTab: "Normal path",
    tamperTab: "If someone alters a record",
    laneTitle: "HOW A RECORD IS SEALED & CHECKED",
    step1Title: "Issuing Department",
    step1SubNormal: "Revenue · Land · RTI",
    step1SubTamper: "Record altered secretly",
    step1TagNormal: "Office Desk",
    step1TagTamper: "Edited!",
    step1CodeNormal: "stamps verified seal",
    step1CodeTamper: "seal no longer matches",
    arrow1Normal: "sealed",
    arrow1Tamper: "mismatch",
    step2Tag: "Permanent",
    step2Title: "Public Record Log",
    step2Sub: "Permanent public register",
    step2Code: "locks timestamp & seal",
    step3Tag: "Watchdogs",
    step3Title: "Independent Monitors",
    step3Sub: "Separate backup copies",
    step3CodeNormal: "confirms no rewrites",
    step3CodeTamper: "flags edit / conflict",
    arrow3: "QR / file",
    step4Tag: "On Your Phone",
    step4Title: "Citizen Check",
    step4Sub: "QR code / proof file",
    step4Code: "works even offline",
    checkNote: "Checks department seal + public timestamp & record seal",
    decisionL1: "Do record &",
    decisionL2: "seals match?",
    noLabel: "NO",
    yesLabel: "YES",
    failTitle: "Alteration Flagged",
    failSub: "Warning raised immediately",
    okTitle: "Confirmed Unchanged",
    okSub: "Matches public log & timestamp",
    bottomCaption:
      "Only unreadable sealed codes enter the public log — your name and private document details never leave the office.",
    stages: [
      {
        id: "01",
        actor: "Issuing office",
        action: "Issue & stamp",
        detail: "Creates a unique sealed code for your document and stamps it with the verified department seal.",
        output: "Sealed code (no private info published)",
      },
      {
        id: "02",
        actor: "Public Record Log",
        action: "Lock & timestamp",
        detail: "Adds the sealed code to the permanent public register and updates the public timestamp & record seal.",
        output: "Record # + public timestamp & seal",
      },
      {
        id: "03",
        actor: "Independent Watchdogs",
        action: "Watch for changes",
        detail: "Separate observers keep their own copies of past seals so nobody can quietly rewrite history.",
        output: "Verified public history",
      },
      {
        id: "04",
        actor: "Citizen / Auditor",
        action: "Check on your phone",
        detail: "Scan the QR code or open the proof file right in your browser — even without internet.",
        output: "Green Unchanged or Red Warning",
      },
    ],
  },
  hi: {
    normalHint: "सरकारी कार्यालय से नागरिक की ऑफ़लाइन जांच तक का सामान्य रास्ता।",
    tamperHint: "देखें क्या होता है जब कोई रिकॉर्ड बदलता है, हटाता है या लॉग इतिहास दोहराता है।",
    normalTab: "सामान्य फ़्लो",
    tamperTab: "छेड़छाड़ होने पर",
    laneTitle: "प्रकाशन और सीलिंग प्रक्रिया",
    step1Title: "जारीकर्ता विभाग",
    step1SubNormal: "राजस्व · भूमि · RTI",
    step1SubTamper: "रिकॉर्ड चुपचाप बदला गया",
    step1TagNormal: "कार्यालय",
    step1TagTamper: "DB बदला!",
    step1CodeNormal: "रिकॉर्ड + सॉल्ट → SHA-256",
    step1CodeTamper: "हैश पूरी तरह बदल गया",
    arrow1Normal: "हस्ताक्षर",
    arrow1Tamper: "असमेल",
    step2Tag: "अपेंड-ओनली",
    step2Title: "पब्लिक ट्रस्ट लॉग",
    step2Sub: "RFC 9162 मर्कल ट्री",
    step2Code: "लॉग हेड (STH) साइन करता है",
    step3Tag: "वॉचडॉग",
    step3Title: "विटनेस और मॉनिटर",
    step3Sub: "w1, w2 + अलग साक्ष्य DB",
    step3CodeNormal: "कंसिस्टेंसी सह-हस्ताक्षर",
    step3CodeTamper: "स्प्लिट-व्यू / बदलाव पकड़ा",
    arrow3: "प्रमाण",
    step4Tag: "ऑफ़लाइन जांच",
    step4Title: "नागरिक / ऑडिटर",
    step4Sub: "QR / .proof.json / हैश",
    step4Code: "ब्राउज़र में लोकल चलता है",
    checkNote: "मर्कल रूट पुनः गणना + Ed25519 हस्ताक्षर जांच",
    decisionL1: "क्या हैश और",
    decisionL2: "हस्ताक्षर मेल खाते हैं?",
    noLabel: "नहीं",
    yesLabel: "हाँ",
    failTitle: "छेड़छाड़ पकड़ी गई",
    failSub: "सार्वजनिक असमेल अलर्ट जारी",
    okTitle: "सत्यापित · अपरिवर्तित",
    okSub: "लॉग स्नैपशॉट में मौजूद और सुरक्षित",
    bottomCaption:
      "पब्लिक लॉग में केवल सॉल्टेड SHA-256 हैश जाते हैं — निजी दस्तावेज़ कार्यालय से बाहर नहीं जाते।",
    stages: [
      {
        id: "01",
        actor: "सरकारी विभाग",
        action: "जारी और हैश",
        detail: "रिकॉर्ड + रैंडम सॉल्ट मिलाकर SHA-256 फ़िंगरप्रिंट बनाता है और Ed25519 कुंजी से साइन करता है।",
        output: "सॉल्टेड हैश (कोई निजी डेटा बाहर नहीं)",
      },
      {
        id: "02",
        actor: "पब्लिक ट्रस्ट लॉग",
        action: "जोड़ें और सील करें",
        detail: "हस्ताक्षरित हैश को RFC 9162 मर्कल ट्री में जोड़ता है और नया लॉग हेड (STH) साइन करता है।",
        output: "प्रविष्टि # + साइन मर्कल रूट",
      },
      {
        id: "03",
        actor: "विटनेस और मॉनिटर",
        action: "इतिहास जांच",
        detail: "स्वतंत्र w1 व w2 विटनेस अपेंड-ओनली कंसिस्टेंसी जांचकर साइन चेकपॉइंट सहेजते हैं।",
        output: "सह-हस्ताक्षरित चेकपॉइंट",
      },
      {
        id: "04",
        actor: "नागरिक / ऑडिटर",
        action: "ऑफ़लाइन जांच",
        detail: "QR स्कैन या .proof.json से मर्कल रूट और Ed25519 हस्ताक्षर सीधे डिवाइस पर जांचता है।",
        output: "हरा सत्यापित या लाल अलर्ट",
      },
    ],
  },
  mr: {
    normalHint: "सरकारी कार्यालयापासून नागरिकाच्या ऑफलाइन तपासणीपर्यंतचा सामान्य प्रवास.",
    tamperHint: "कोणी नोंद बदलली, हटवली किंवा लॉग इतिहास बदलला तर काय होते ते पहा.",
    normalTab: "सामान्य फ्लो",
    tamperTab: "छेडछाड झाल्यास",
    laneTitle: "प्रकाशन आणि सीलिंग प्रक्रिया",
    step1Title: "जारीकर्ता विभाग",
    step1SubNormal: "महसूल · भूमी · RTI",
    step1SubTamper: "नोंद गुपचूप बदलली",
    step1TagNormal: "कार्यालय",
    step1TagTamper: "DB बदलला!",
    step1CodeNormal: "नोंद + सॉल्ट → SHA-256",
    step1CodeTamper: "हॅश पूर्णपणे बदलला",
    arrow1Normal: "स्वाक्षरी",
    arrow1Tamper: "विसंगती",
    step2Tag: "अपेंड-ओनली",
    step2Title: "पब्लिक ट्रस्ट लॉग",
    step2Sub: "RFC 9162 मर्कल ट्री",
    step2Code: "लॉग हेड (STH) साइन करतो",
    step3Tag: "वॉचडॉग",
    step3Title: "विटनेस व मॉनिटर",
    step3Sub: "w1, w2 + स्वतंत्र पुरावा DB",
    step3CodeNormal: "कन्सिस्टन्सी सह-स्वाक्षरी",
    step3CodeTamper: "स्प्लिट-व्यू / बदल पकडला",
    arrow3: "पुरावा",
    step4Tag: "ऑफलाइन तपासणी",
    step4Title: "नागरिक / ऑडिटर",
    step4Sub: "QR / .proof.json / हॅश",
    step4Code: "ब्राउझरमध्ये लोकल चालते",
    checkNote: "मर्कल रूट पुन्हा मोजतो + Ed25519 स्वाक्षरी तपासतो",
    decisionL1: "हॅश आणि स्वाक्षरी",
    decisionL2: "जुळतात का?",
    noLabel: "नाही",
    yesLabel: "होय",
    failTitle: "छेडछाड पकडली",
    failSub: "सार्वजनिक विसंगती अलर्ट जारी",
    okTitle: "सत्यापित · अपरिवर्तित",
    okSub: "लॉग स्नॅपशॉटमध्ये सुरक्षित आणि अखंड",
    bottomCaption:
      "पब्लिक लॉगमध्ये फक्त सॉल्टेड SHA-256 हॅश जातात — वैयक्तिक कागदपत्रे कार्यालयाबाहेर जात नाहीत.",
    stages: [
      {
        id: "01",
        actor: "सरकारी विभाग",
        action: "जारी आणि हॅश",
        detail: "नोंद + रँडम सॉल्ट एकत्र करून SHA-256 फिंगरप्रिंट तयार करतो आणि Ed25519 कीने साइन करतो.",
        output: "सॉल्टेड हॅश (खाजगी डेटा बाहेर नाही)",
      },
      {
        id: "02",
        actor: "पब्लिक ट्रस्ट लॉग",
        action: "जोडा आणि सील करा",
        detail: "स्वाक्षरी केलेला हॅश RFC 9162 मर्कल ट्रीमध्ये जोडून नवीन लॉग हेड (STH) साइन करतो.",
        output: "नोंद # + साइन मर्कल रूट",
      },
      {
        id: "03",
        actor: "विटनेस व मॉनिटर",
        action: "इतिहास पडताळणी",
        detail: "स्वतंत्र w1 व w2 विटनेस अपेंड-ओनली सातत्य तपासून सह-स्वाक्षरीकृत चेकपॉइंट ठेवतात.",
        output: "सह-स्वाक्षरीकृत चेकपॉइंट",
      },
      {
        id: "04",
        actor: "नागरिक / ऑडिटर",
        action: "ऑफलाइन तपासणी",
        detail: "QR स्कॅन किंवा .proof.json वरून मर्कल रूट व Ed25519 स्वाक्षरी थेट डिव्हाइसवर तपासतो.",
        output: "हिरवे सत्यापित किंवा लाल अलर्ट",
      },
    ],
  },
};

export function PramansetuFlowchart() {
  const { lang } = useLanguage();
  const c = FLOW_COPY[lang] ?? FLOW_COPY.en;
  const [mode, setMode] = useState<FlowMode>("normal");
  const [activeStage, setActiveStage] = useState<string | null>(null);
  const isTamper = mode === "tamper";

  return (
    <div className="space-y-4">
      {/* Mode switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[var(--muted)]">
          {isTamper ? c.tamperHint : c.normalHint}
        </p>
        <div
          role="tablist"
          aria-label="Flowchart scenario"
          className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--soft)] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isTamper}
            onClick={() => setMode("normal")}
            className={`h-9 px-3.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 active:scale-[0.97] cursor-pointer ${
              !isTamper
                ? "bg-[var(--brand-cta)] text-white shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--panel)]/70"
            }`}
          >
            {c.normalTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isTamper}
            onClick={() => setMode("tamper")}
            className={`h-9 px-3.5 text-xs sm:text-sm font-semibold rounded-lg transition-all duration-150 active:scale-[0.97] cursor-pointer ${
              isTamper
                ? "bg-[#b91c1c] text-white shadow-sm"
                : "text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--panel)]/70"
            }`}
          >
            {c.tamperTab}
          </button>
        </div>
      </div>

      {/* Main SVG Flowchart */}
      <div
        tabIndex={0}
        role="region"
        aria-label={`Pramansetu flowchart in ${isTamper ? "tamper detection" : "normal"} mode`}
        className="w-full overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 sm:p-6 shadow-[var(--shadow-card)]"
      >
        <svg
          viewBox="0 0 980 390"
          role="img"
          aria-label={c.laneTitle}
          className="min-w-[820px] w-full h-auto block font-sans"
        >
          <defs>
            <marker id="pf-arrow-blue" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M1 1L9 5L1 9" fill="none" stroke="var(--brand)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
            <marker id="pf-arrow-green" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M1 1L9 5L1 9" fill="none" stroke="var(--verified)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
            <marker id="pf-arrow-red" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M1 1L9 5L1 9" fill="none" stroke="var(--danger)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
            <marker id="pf-arrow-saffron" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M1 1L9 5L1 9" fill="none" stroke="#F97316" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </marker>
          </defs>

          <rect x="16" y="18" width="948" height="176" rx="16" fill="var(--page)" stroke="var(--line)" strokeWidth="1" />
          <text x="34" y="42" fill="var(--muted)" fontSize="11" fontWeight="700" letterSpacing="0.06em">
            {c.laneTitle}
          </text>

          {/* Step 1 */}
          <g
            onClick={() => setActiveStage(activeStage === "01" ? null : "01")}
            className="cursor-pointer"
          >
            <rect x="34" y="62" width="190" height="108" rx="12" fill="var(--panel)" stroke={activeStage === "01" ? "#F97316" : isTamper ? "var(--danger)" : "var(--brand)"} strokeWidth={activeStage === "01" ? "3" : isTamper ? "2" : "1.75"} />
            <rect x="48" y="76" width="38" height="20" rx="6" fill={isTamper ? "var(--alert)" : "var(--wash)"} />
            <text x="67" y="90" textAnchor="middle" fill={isTamper ? "var(--danger)" : "var(--brand)"} fontSize="10.5" fontWeight="700" fontFamily="monospace">01</text>
            <text x="96" y="90" fill="var(--muted)" fontSize="11" fontWeight="600">{isTamper ? c.step1TagTamper : c.step1TagNormal}</text>
            <text x="48" y="118" fill="var(--ink)" fontSize="14.5" fontWeight="700">{c.step1Title}</text>
            <text x="48" y="138" fill="var(--muted)" fontSize="11.5">{isTamper ? c.step1SubTamper : c.step1SubNormal}</text>
            <text x="48" y="155" fill={isTamper ? "var(--danger)" : "var(--muted)"} fontSize="10.5" fontFamily="monospace">{isTamper ? c.step1CodeTamper : c.step1CodeNormal}</text>
          </g>

          <line x1="224" y1="116" x2="264" y2="116" stroke={isTamper ? "var(--danger)" : "var(--brand)"} strokeWidth="2" strokeDasharray={isTamper ? "5 4" : undefined} markerEnd={isTamper ? "url(#pf-arrow-red)" : "url(#pf-arrow-blue)"} />
          <text x="244" y="106" textAnchor="middle" fill={isTamper ? "var(--danger)" : "var(--muted)"} fontSize="9.5" fontWeight="600">
            {isTamper ? c.arrow1Tamper : c.arrow1Normal}
          </text>

          {/* Step 2 */}
          <g
            onClick={() => setActiveStage(activeStage === "02" ? null : "02")}
            className="cursor-pointer"
          >
            <rect x="268" y="62" width="202" height="108" rx="12" fill="var(--panel)" stroke="#F97316" strokeWidth={activeStage === "02" ? "3.2" : "2"} />
            <rect x="282" y="76" width="38" height="20" rx="6" fill="rgba(249,115,22,0.14)" />
            <text x="301" y="90" textAnchor="middle" fill="#EA580C" fontSize="10.5" fontWeight="700" fontFamily="monospace">02</text>
            <text x="330" y="90" fill="var(--muted)" fontSize="11" fontWeight="600">{c.step2Tag}</text>
            <text x="282" y="118" fill="var(--ink)" fontSize="14.5" fontWeight="700">{c.step2Title}</text>
            <text x="282" y="138" fill="var(--muted)" fontSize="11.5">{c.step2Sub}</text>
            <text x="282" y="155" fill="var(--muted)" fontSize="10.5" fontFamily="monospace">{c.step2Code}</text>
          </g>

          <line x1="470" y1="116" x2="510" y2="116" stroke="#F97316" strokeWidth="2" markerEnd="url(#pf-arrow-saffron)" />
          <text x="490" y="106" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontWeight="600">STH</text>

          {/* Step 3 */}
          <g
            onClick={() => setActiveStage(activeStage === "03" ? null : "03")}
            className="cursor-pointer"
          >
            <rect x="514" y="62" width="202" height="108" rx="12" fill="var(--panel)" stroke={activeStage === "03" ? "#F97316" : "var(--brand)"} strokeWidth={activeStage === "03" ? "3" : "1.75"} />
            <rect x="528" y="76" width="38" height="20" rx="6" fill="var(--wash)" />
            <text x="547" y="90" textAnchor="middle" fill="var(--brand)" fontSize="10.5" fontWeight="700" fontFamily="monospace">03</text>
            <text x="576" y="90" fill="var(--muted)" fontSize="11" fontWeight="600">{c.step3Tag}</text>
            <text x="528" y="118" fill="var(--ink)" fontSize="14.5" fontWeight="700">{c.step3Title}</text>
            <text x="528" y="138" fill="var(--muted)" fontSize="11.5">{c.step3Sub}</text>
            <text x="528" y="155" fill="var(--muted)" fontSize="10.5" fontFamily="monospace">{isTamper ? c.step3CodeTamper : c.step3CodeNormal}</text>
          </g>

          <line x1="716" y1="116" x2="756" y2="116" stroke="var(--brand)" strokeWidth="2" markerEnd="url(#pf-arrow-blue)" />
          <text x="736" y="106" textAnchor="middle" fill="var(--muted)" fontSize="9.5" fontWeight="600">{c.arrow3}</text>

          {/* Step 4 */}
          <g
            onClick={() => setActiveStage(activeStage === "04" ? null : "04")}
            className="cursor-pointer"
          >
            <rect x="760" y="62" width="186" height="108" rx="12" fill="var(--panel)" stroke={activeStage === "04" ? "#F97316" : "var(--brand)"} strokeWidth={activeStage === "04" ? "3" : "1.75"} />
            <rect x="774" y="76" width="38" height="20" rx="6" fill="var(--wash)" />
            <text x="793" y="90" textAnchor="middle" fill="var(--brand)" fontSize="10.5" fontWeight="700" fontFamily="monospace">04</text>
            <text x="822" y="90" fill="var(--muted)" fontSize="11" fontWeight="600">{c.step4Tag}</text>
            <text x="774" y="118" fill="var(--ink)" fontSize="14.5" fontWeight="700">{c.step4Title}</text>
            <text x="774" y="138" fill="var(--muted)" fontSize="11.5">{c.step4Sub}</text>
            <text x="774" y="155" fill="var(--muted)" fontSize="10.5" fontFamily="monospace">{c.step4Code}</text>
          </g>

          <path d="M853 170 V218 H535 V232" fill="none" stroke="var(--brand)" strokeWidth="2" markerEnd="url(#pf-arrow-blue)" />
          <path d="M615 170 V206 H490 V222" fill="none" stroke={isTamper ? "var(--danger)" : "var(--line-strong)"} strokeWidth={isTamper ? "2.2" : "1.4"} strokeDasharray="4 3" markerEnd={isTamper ? "url(#pf-arrow-red)" : undefined} />
          <text x="695" y="211" textAnchor="middle" fill="var(--muted)" fontSize="10" fontWeight="600">{c.checkNote}</text>

          {/* Decision Diamond */}
          <g transform="translate(490, 294)">
            <polygon points="0,-58 124,0 0,58 -124,0" fill={isTamper ? "var(--alert)" : "var(--wash)"} stroke={isTamper ? "var(--danger)" : "#F97316"} strokeWidth="2.2" />
            <text y="-6" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">{c.decisionL1}</text>
            <text y="12" textAnchor="middle" fill="var(--ink)" fontSize="13" fontWeight="700">{c.decisionL2}</text>
          </g>

          {/* Left Branch */}
          <path d="M366 294 H268" fill="none" stroke={isTamper ? "var(--danger)" : "var(--line-strong)"} strokeWidth={isTamper ? "2.5" : "1.6"} markerEnd="url(#pf-arrow-red)" />
          <rect x="294" y="273" width="44" height="17" rx="4" fill={isTamper ? "var(--alert)" : "var(--panel)"} />
          <text x="316" y="285" textAnchor="middle" fill="var(--danger)" fontSize="10" fontWeight="700">{c.noLabel}</text>

          <g opacity={isTamper ? 1 : 0.72}>
            <rect x="34" y="246" width="230" height="96" rx="14" fill={isTamper ? "var(--alert)" : "var(--panel)"} stroke="var(--danger)" strokeWidth={isTamper ? "2.5" : "1.5"} />
            <text x="54" y="276" fill="var(--danger)" fontSize="14.5" fontWeight="800">{c.failTitle}</text>
            <text x="54" y="298" fill="var(--ink)" fontSize="11.5">{c.failSub}</text>
            <text x="54" y="317" fill="var(--danger)" fontSize="10.5" fontFamily="monospace">TAMPER · DELETE · SPLIT_VIEW</text>
          </g>

          {/* Right Branch */}
          <path d="M614 294 H712" fill="none" stroke={!isTamper ? "var(--verified)" : "var(--line-strong)"} strokeWidth={!isTamper ? "2.5" : "1.6"} markerEnd="url(#pf-arrow-green)" />
          <rect x="640" y="273" width="44" height="17" rx="4" fill={!isTamper ? "var(--verified-bg)" : "var(--panel)"} />
          <text x="662" y="285" textAnchor="middle" fill="var(--verified)" fontSize="10" fontWeight="700">{c.yesLabel}</text>

          <g opacity={!isTamper ? 1 : 0.72}>
            <rect x="716" y="246" width="230" height="96" rx="14" fill={!isTamper ? "var(--verified-bg)" : "var(--panel)"} stroke="var(--verified)" strokeWidth={!isTamper ? "2.5" : "1.5"} />
            <text x="736" y="276" fill="var(--verified)" fontSize="14.5" fontWeight="800">{c.okTitle}</text>
            <text x="736" y="298" fill="var(--ink)" fontSize="11.5">{c.okSub}</text>
            <text x="736" y="317" fill="var(--verified)" fontSize="10.5" fontFamily="monospace">Ed25519 + Merkle proof valid</text>
          </g>

          <text x="490" y="376" textAnchor="middle" fill="var(--muted)" fontSize="11">{c.bottomCaption}</text>
        </svg>
      </div>

      {/* Stage breakdown cards (click to highlight in SVG) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {c.stages.map((stage) => {
          const isSelected = activeStage === stage.id;
          return (
            <button
              key={stage.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setActiveStage(isSelected ? null : stage.id)}
              className={`text-left rounded-xl border p-4 flex flex-col gap-1.5 cursor-pointer transition-all duration-150 active:scale-[0.98] ${
                isSelected
                  ? "border-2 border-[var(--brand-cta)] bg-[var(--wash)] shadow-sm"
                  : "border-[var(--line)] bg-[var(--panel)] hover:border-[var(--line-strong)]"
              }`}
            >
              <div className="w-full flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--saffron)]">
                  {stage.id}
                </span>
                <span className="text-xs font-semibold text-[var(--muted)]">{stage.actor}</span>
              </div>
              <h3 className="text-sm font-bold text-[var(--ink)]">{stage.action}</h3>
              <p className="text-xs sm:text-[13px] text-[var(--muted)] leading-relaxed flex-1">{stage.detail}</p>
              <p className="w-full pt-2 mt-1 border-t border-[var(--line)] font-mono text-xs text-[var(--brand)]">
                {stage.output}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
