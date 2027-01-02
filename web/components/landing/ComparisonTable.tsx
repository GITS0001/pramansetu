"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import type { Lang } from "@/lib/i18n";

const COPY: Record<
  Lang,
  {
    qHeader: string;
    tradHeader: string;
    oursHeader: string;
    rows: Array<[string, string, string]>;
  }
> = {
  en: {
    qHeader: "Question",
    tradHeader: "Traditional records",
    oursHeader: "With Pramansetu",
    rows: [
      [
        "Checking a record",
        "Visit the office or rely on visual inspection",
        "Scan the QR code or upload your proof file right on your phone",
      ],
      [
        "Detecting changes",
        "Silent edits can go unnoticed",
        "Changing even one digit breaks the record seal immediately",
      ],
      [
        "Corrections",
        "Replacements can erase what came before",
        "Corrected version is added while original history is preserved",
      ],
      [
        "Personal data",
        "Copies can spread across servers",
        "Public log stores unreadable sealed codes only — never personal documents",
      ],
    ],
  },
  hi: {
    qHeader: "प्रश्न",
    tradHeader: "पारंपरिक रिकॉर्ड",
    oursHeader: "प्रमाणसेतु के साथ",
    rows: [
      [
        "रिकॉर्ड की जांच",
        "जारी करने वाले कार्यालय से पूछें या आंखों से मिलान करें",
        "अपने ही डिवाइस पर हस्ताक्षरित प्रमाण की सीधी जांच करें",
      ],
      [
        "बदलाव का पता लगाना",
        "चुपचाप किए गए बदलाव अनदेखे रह सकते हैं",
        "एक बाइट का बदलाव भी सॉल्टेड फ़िंगरप्रिंट बदल देता है",
      ],
      [
        "सुधार (Corrections)",
        "बदले गए रिकॉर्ड का कोई ऑडिट ट्रेल नहीं रहता",
        "हर सुधार एक जुड़ा हुआ नया संस्करण जोड़ता है",
      ],
      [
        "व्यक्तिगत डेटा",
        "दस्तावेज़ की प्रतियाँ अलग-अलग सिस्टम में फैल सकती हैं",
        "सार्वजनिक लॉग में केवल हैश कमिटमेंट होते हैं, दस्तावेज़ नहीं",
      ],
    ],
  },
  mr: {
    qHeader: "प्रश्न",
    tradHeader: "पारंपरिक नोंदी",
    oursHeader: "प्रमाणसेतू सोबत",
    rows: [
      [
        "नोंद तपासणे",
        "संबंधित कार्यालयात विचारणा किंवा डोळ्यांनी तुलना",
        "तुमच्याच डिव्हाइसवर स्वाक्षरी केलेला पुरावा थेट तपासा",
      ],
      [
        "बदल ओळखणे",
        "गुपचूप केलेले बदल लक्षात न येऊ शकतात",
        "एका बाइटचाही बदल सॉल्टेड फिंगरप्रिंट बदलतो",
      ],
      [
        "दुरुस्ती (Corrections)",
        "बदललेल्या नोंदीचा ऑडिट ट्रेल राहत नाही",
        "प्रत्येक दुरुस्ती जोडलेली नवीन आवृत्ती म्हणून नोंदवली जाते",
      ],
      [
        "वैयक्तिक माहिती",
        "कागदपत्रांच्या प्रती अनेक सिस्टीममध्ये पसरू शकतात",
        "सार्वजनिक लॉगमध्ये फक्त हॅश असतात, कागदपत्रे नाहीत",
      ],
    ],
  },
};

export function ComparisonTable() {
  const { lang } = useLanguage();
  const c = COPY[lang] ?? COPY.en;

  return (
    <>
      {/* Desktop / Tablet table (>= 640px) */}
      <div className="hidden sm:block rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-offset)]">
        <div className="grid grid-cols-[0.85fr_1fr_1fr] border-b border-[var(--line)] bg-[var(--page)] text-sm font-bold">
          <span className="p-4 text-[var(--muted)]">{c.qHeader}</span>
          <span className="flex items-center gap-2 p-4 text-[var(--danger)]">
            <CloseIcon size={16} /> {c.tradHeader}
          </span>
          <span className="flex items-center gap-2 p-4 text-[var(--good)]">
            <CheckIcon size={16} /> {c.oursHeader}
          </span>
        </div>
        {c.rows.map(([question, traditional, ours]) => (
          <div
            key={question}
            className="grid grid-cols-[0.85fr_1fr_1fr] border-b last:border-b-0 border-[var(--line)] text-sm"
          >
            <span className="p-4 font-semibold text-[var(--ink)]">{question}</span>
            <span className="p-4 leading-6 text-[var(--muted)]">{traditional}</span>
            <span className="h-full bg-[var(--safe)]/55 border-l border-[var(--line)]/60 p-4 leading-6 text-[var(--ink)] font-medium block">
              {ours}
            </span>
          </div>
        ))}
      </div>

      {/* Mobile stacked comparison cards (< 640px) */}
      <div className="sm:hidden space-y-3">
        {c.rows.map(([question, traditional, ours]) => (
          <article
            key={question}
            className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-card)] text-sm"
          >
            <h3 className="px-4 py-3 font-bold text-[var(--ink)] border-b border-[var(--line)] bg-[var(--page)]">
              {question}
            </h3>
            <div className="p-4 space-y-1 border-b border-[var(--line)]">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--danger)]">
                <CloseIcon size={14} /> {c.tradHeader}
              </p>
              <p className="leading-6 text-[var(--muted)]">{traditional}</p>
            </div>
            <div className="p-4 space-y-1 bg-[var(--safe)]/55">
              <p className="flex items-center gap-1.5 text-xs font-bold text-[var(--good)]">
                <CheckIcon size={14} /> {c.oursHeader}
              </p>
              <p className="leading-6 font-medium text-[var(--ink)]">{ours}</p>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
