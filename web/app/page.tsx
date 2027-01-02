"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import {
  Accordion,
  BackToTop,
  ComparisonTable,
  FinalCta,
  HeroSection,
  InteractiveFeaturesGrid,
  MobileAppPreview,
  ProofConsole,
  Reveal,
  Section,
  SectionHeading,
  SecuritySimulator,
} from "@/components/landing";
import { useLanguage } from "@/components/LanguageProvider";
import { HOME_I18N, LANDING_I18N, type Lang } from "@/lib/i18n";
import { DEMO_VIDEO_URL } from "@/lib/site";

const PAGE_COPY: Record<
  Lang,
  {
    previewEyebrow: string;
    previewTitle: string;
    previewLead: string;
    exploreLab: string;
    browseLog: string;
    benchLabel: string;
    benchSub: string;
    bench1: string;
    bench2: string;
    bench3: string;
    bench4: string;
    problemTitle: string;
    problemLead: string;
    readFullGuide: string;
    featuresTitle: string;
    featuresLead: string;
    securityEyebrow: string;
    securityTitle: string;
    securityLead: string;
  }
> = {
  en: {
    previewEyebrow: "Verification preview",
    previewTitle: "Don't just trust. Verify.",
    previewLead:
      "See how a record turns into a checkable fingerprint and signed snapshot. A valid check proves nothing changed since logging — not that the facts inside are true.",
    exploreLab: "Try the tamper demo →",
    browseLog: "Browse public log",
    benchLabel: "MEASURED BENCHMARKS",
    benchSub: "/ SYNTHETIC PROTOTYPE DATA",
    bench1: "100,000 log entries added",
    bench2: "Proof size at 100k records",
    bench3: "Proof check time (Node)",
    bench4: "Clean runs, 0 false alerts",
    problemTitle: "Trust shouldn't be a guessing game.",
    problemLead:
      "Traditional records ask you to trust a single database. Pramansetu adds an independent trail anyone can check.",
    readFullGuide: "See the interactive step-by-step guide →",
    featuresTitle: "Everything you need to check a record.",
    featuresLead:
      "Simple tools built for citizens, offices, and auditors — without needing to learn cryptography.",
    securityEyebrow: "Tamper demo",
    securityTitle: "See what happens when someone edits a record.",
    securityLead:
      "Compare a normal database with Pramansetu side by side and see how silent changes get caught.",
  },
  hi: {
    previewEyebrow: "सत्यापन प्रीव्यू",
    previewTitle: "केवल भरोसा न करें। सत्यापित करें।",
    previewLead:
      "देखें कैसे कोई रिकॉर्ड जांचने योग्य फ़िंगरप्रिंट और हस्ताक्षरित स्नैपशॉट बनता है। सफल जांच यह सिद्ध करती है कि लॉग के बाद बदलाव नहीं हुआ — यह नहीं कि अंदर लिखे तथ्य सच हैं।",
    exploreLab: "छेड़छाड़ डेमो देखें →",
    browseLog: "सार्वजनिक लॉग देखें",
    benchLabel: "मापे गए बेंचमार्क",
    benchSub: "/ सिंथेटिक प्रोटोटाइप डेटा",
    bench1: "100,000 लॉग प्रविष्टियाँ जोड़ी गईं",
    bench2: "1 लाख रिकॉर्ड पर प्रूफ़ आकार",
    bench3: "प्रूफ़ जांच समय (Node)",
    bench4: "क्लीन रन, 0 फ़ॉल्स अलर्ट",
    problemTitle: "भरोसा अंदाज़े पर नहीं होना चाहिए।",
    problemLead:
      "पारंपरिक रिकॉर्ड एक ही डेटाबेस पर भरोसा करने को कहते हैं। प्रमाणसेतु एक स्वतंत्र प्रमाण जोड़ता है जिसे कोई भी जांच सकता है।",
    readFullGuide: "इंटरैक्टिव फ़्लोचार्ट और शब्दावली देखें →",
    featuresTitle: "रिकॉर्ड जांचने के लिए ज़रूरी हर सुविधा।",
    featuresLead: "नागरिकों, कार्यालयों और ऑडिटर्स के लिए सरल उपकरण — बिना क्रिप्टोग्राफी सीखे।",
    securityEyebrow: "छेड़छाड़ डेमो",
    securityTitle: "देखें जब कोई रिकॉर्ड बदलता है तो क्या होता है।",
    securityLead:
      "सामान्य डेटाबेस और प्रमाणसेतु की तुलना करें और देखें चुपचाप बदलाव कैसे पकड़े जाते हैं।",
  },
  mr: {
    previewEyebrow: "पडताळणी प्रीव्ह्यू",
    previewTitle: "फक्त विश्वास ठेवू नका. सत्यापित करा.",
    previewLead:
      "नोंद तपासता येणाऱ्या फिंगरप्रिंटमध्ये आणि स्वाक्षरी केलेल्या स्नॅपशॉटमध्ये कशी बदलते ते पहा. वैध तपासणी म्हणजे लॉगनंतर बदल झाला नाही — आतील तथ्ये खरी आहेत असे नाही.",
    exploreLab: "छेडछाड डेमो पहा →",
    browseLog: "सार्वजनिक लॉग पहा",
    benchLabel: "मोजलेले बेंचमार्क",
    benchSub: "/ सिंथेटिक प्रोटोटाइप डेटा",
    bench1: "100,000 लॉग नोंदी जोडल्या",
    bench2: "1 लाख नोंदींवर पुरावा आकार",
    bench3: "पुरावा तपासणी वेळ (Node)",
    bench4: "क्लीन रन, 0 चुकीचे अलर्ट",
    problemTitle: "विश्वास अंदाजावर नसावा.",
    problemLead:
      "पारंपरिक नोंदी एकाच डेटाबेसवर विश्वास ठेवायला सांगतात. प्रमाणसेतू स्वतंत्र पुरावा जोडतो जो कोणीही तपासू शकतो.",
    readFullGuide: "इंटरअॅक्टिव्ह फ्लोचार्ट आणि शब्दकोश पहा →",
    featuresTitle: "नोंद तपासण्यासाठी लागणारी प्रत्येक गोष्ट.",
    featuresLead: "नागरिक, कार्यालये आणि ऑडिटर्ससाठी सोपी साधने — क्रिप्टोग्राफी शिकण्याशिवाय.",
    securityEyebrow: "छेडछाड डेमो",
    securityTitle: "नोंद बदलल्यावर काय होते ते पहा.",
    securityLead:
      "सामान्य डेटाबेस आणि प्रमाणसेतूची तुलना करा आणि गुपचूप बदल कसे पकडले जातात ते पहा.",
  },
};

export default function LandingPage() {
  const { lang } = useLanguage();
  const t = HOME_I18N[lang];
  const landing = LANDING_I18N[lang];
  const p = PAGE_COPY[lang] ?? PAGE_COPY.en;

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    const scrollToHash = () => {
      const target = document.getElementById(id);
      if (!target) return;
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      target.focus({ preventScroll: true });
    };
    const raf = window.requestAnimationFrame(scrollToHash);
    const timer = window.setTimeout(scrollToHash, 80);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="overflow-x-clip">
      {/* 1. Hero + 4-stage Trust Flow */}
      <HeroSection copy={t} demoVideoUrl={DEMO_VIDEO_URL} />

      {/* 2. Split Verification Preview ("Don't just trust. Verify.") + ProofConsole */}
      <Section id="verification-preview" variant="pale" ariaLabelledby="preview-heading">
        <div className="grid items-center gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-14">
          <div className="space-y-4">
            <SectionHeading
              id="preview-heading"
              eyebrow={p.previewEyebrow}
              title={p.previewTitle}
              lead={p.previewLead}
            />
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/#security"
                className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-[var(--ink)] text-sm font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>{p.exploreLab}</span>
              </Link>
              <Link
                href="/log"
                className="min-h-[44px] px-4 py-2 rounded-xl text-[var(--brand)] hover:underline text-sm font-semibold inline-flex items-center"
              >
                {p.browseLog}
              </Link>
            </div>
          </div>
          <ProofConsole />
        </div>
      </Section>

      {/* 3. Measured Benchmark Snapshot Strip */}
      <section
        id="trust-strip"
        tabIndex={-1}
        aria-label="Verified benchmark snapshot"
        className="relative scroll-mt-20 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--panel)_65%,transparent)] py-8 focus:outline-none"
      >
        <div
          aria-hidden="true"
          className="ps-page-dots pointer-events-none select-none absolute inset-0 opacity-35"
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <p className="flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center font-mono text-xs font-semibold tracking-[0.08em] text-[var(--muted)]">
            <span className="inline-flex items-center gap-2">
              <span className="size-1.5 shrink-0 rounded-full bg-[var(--saffron)]" aria-hidden="true" />
              <span>{p.benchLabel}</span>
            </span>
            <span className="text-[var(--brand)]">{p.benchSub}</span>
          </p>
          <dl className="grid grid-cols-2 gap-y-5 text-center sm:grid-cols-4">
            <div className="px-2">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] font-mono">
                0.125 s
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">{p.bench1}</dt>
            </div>
            <div className="px-2 sm:border-l sm:border-[var(--line)]">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] font-mono">
                17 nodes
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">{p.bench2}</dt>
            </div>
            <div className="px-2 sm:border-l sm:border-[var(--line)]">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] font-mono">
                3.04 ms
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">{p.bench3}</dt>
            </div>
            <div className="px-2 sm:border-l sm:border-[var(--line)]">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)] font-mono">
                20 / 20
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">{p.bench4}</dt>
            </div>
          </dl>
        </div>
      </section>

      {/* 4. Problem + Traditional vs Pramansetu Comparison */}
      <Section id="problem" variant="pale" ariaLabelledby="problem-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="problem-heading"
            eyebrow={landing.problem.eyebrow}
            title={p.problemTitle}
            lead={p.problemLead}
            centered
          />
          <ComparisonTable />
          <div className="flex justify-center pt-1">
            <Link
              href="/how-it-works"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-sm font-semibold text-[var(--brand)] inline-flex items-center transition-colors"
            >
              {p.readFullGuide}
            </Link>
          </div>
        </Reveal>
      </Section>

      {/* 5. Plain-language 3x2 Features Grid */}
      <Section id="features" variant="white" ariaLabelledby="features-heading">
        <Reveal className="space-y-10">
          <SectionHeading
            id="features-heading"
            eyebrow={landing.features.eyebrow}
            title={p.featuresTitle}
            lead={p.featuresLead}
            centered
          />
          <InteractiveFeaturesGrid />
        </Reveal>
      </Section>

      {/* 6. Interactive Security Lab Simulator */}
      <Section id="security" variant="pale" ariaLabelledby="security-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="security-heading"
            eyebrow={p.securityEyebrow}
            title={p.securityTitle}
            lead={p.securityLead}
            centered
          />
          <SecuritySimulator />
        </Reveal>
      </Section>

      {/* 7. Interactive Mobile App Phone UI Preview */}
      <Section id="mobile" variant="white" ariaLabel="Mobile app preview">
        <Reveal>
          <MobileAppPreview />
        </Reveal>
      </Section>

      {/* 8. FAQ */}
      <Section id="faq" variant="pale" ariaLabelledby="faq-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="faq-heading"
            eyebrow={landing.faq.eyebrow}
            title={landing.faq.title}
            lead={landing.faq.lead}
            centered
          />
          <div className="mx-auto max-w-3xl">
            <Accordion items={landing.faq.items} />
          </div>
        </Reveal>
      </Section>

      {/* Closing CTA */}
      <FinalCta />

      <BackToTop />
    </div>
  );
}
