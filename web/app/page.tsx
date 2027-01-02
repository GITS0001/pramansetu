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
    previewEyebrow: "Quick walkthrough",
    previewTitle: "Don't just guess. Check in seconds.",
    previewLead:
      "See how a certificate gets stamped at the department and checked on your own device. A valid check confirms nothing changed since logging — not that the facts inside are true.",
    exploreLab: "Try the tamper demo →",
    browseLog: "Browse public log",
    benchLabel: "MEASURED SPEED & RELIABILITY",
    benchSub: "/ SYNTHETIC PROTOTYPE DATA",
    bench1: "100,000 records sealed",
    bench2: "Small enough for a QR code",
    bench3: "Check time on your device",
    bench4: "Clean runs, 0 false alerts",
    problemTitle: "You shouldn't have to guess if a record was altered.",
    problemLead:
      "Traditional portals ask you to take one office database at its word. Pramansetu adds an independent public trail anyone can check.",
    readFullGuide: "See the interactive step-by-step guide →",
    featuresTitle: "Everything you need to check a record.",
    featuresLead:
      "Simple tools built for citizens, offices, and auditors — without needing to learn cryptography.",
    securityEyebrow: "Tamper demo",
    securityTitle: "See how secret edits get caught.",
    securityLead:
      "Compare an ordinary database with Pramansetu side by side and see how silent changes get caught.",
  },
  hi: {
    previewEyebrow: "त्वरित झलक",
    previewTitle: "केवल अंदाज़ा न लगाएँ। सेकंडों में जांचें।",
    previewLead:
      "देखें कि प्रमाणपत्र पर विभाग की मुहर कैसे लगती है और आप अपने डिवाइस पर उसकी जांच कैसे कर सकते हैं। मान्य जांच यह पुष्टि करती है कि लॉग के बाद कुछ नहीं बदला — यह नहीं कि अंदर लिखे तथ्य सच हैं।",
    exploreLab: "छेड़छाड़ डेमो देखें →",
    browseLog: "सार्वजनिक लॉग देखें",
    benchLabel: "मापी गई गति और सटीकता",
    benchSub: "/ सिंथेटिक प्रोटोटाइप डेटा",
    bench1: "1,00,000 रिकॉर्ड सील",
    bench2: "QR कोड में फिट आकार",
    bench3: "आपके डिवाइस पर जांच समय",
    bench4: "क्लीन रन, 0 ग़लत अलर्ट",
    problemTitle: "रिकॉर्ड बदला तो नहीं गया — इसका अंदाज़ा क्यों लगाएँ?",
    problemLead:
      "पारंपरिक पोर्टल आपसे एक ही डेटाबेस पर भरोसा करने को कहते हैं। प्रमाणसेतु एक स्वतंत्र सार्वजनिक निशान जोड़ता है जिसे कोई भी जांच सकता है।",
    readFullGuide: "इंटरैक्टिव चरण-दर-चरण गाइड देखें →",
    featuresTitle: "रिकॉर्ड जांचने के लिए ज़रूरी हर सुविधा।",
    featuresLead: "नागरिकों, कार्यालयों और ऑडिटर्स के लिए सरल उपकरण — बिना क्रिप्टोग्राफी सीखे।",
    securityEyebrow: "छेड़छाड़ डेमो",
    securityTitle: "देखें गुप्त बदलाव कैसे पकड़े जाते हैं।",
    securityLead:
      "सामान्य डेटाबेस और प्रमाणसेतु की तुलना करें और देखें चुपचाप बदलाव कैसे पकड़े जाते हैं।",
  },
  mr: {
    previewEyebrow: "झटपट आढावा",
    previewTitle: "फक्त अंदाज लावू नका. सेकंदांत तपासा.",
    previewLead:
      "कागदपत्रावर विभागाची मोहर कशी लागते आणि तुम्ही तुमच्या डिव्हाइसवर ते कसे तपासू शकता ते पहा. वैध तपासणी म्हणजे लॉगनंतर बदल झाला नाही — आतील तथ्ये खरी आहेत असे नाही.",
    exploreLab: "छेडछाड डेमो पहा →",
    browseLog: "सार्वजनिक लॉग पहा",
    benchLabel: "मोजलेला वेग आणि अचूकता",
    benchSub: "/ सिंथेटिक प्रोटोटाइप डेटा",
    bench1: "1,00,000 नोंदी सील",
    bench2: "QR कोडमध्ये बसणारे आकारमान",
    bench3: "तुमच्या डिव्हाइसवरील तपासणी वेळ",
    bench4: "क्लीन रन, 0 चुकीचे अलर्ट",
    problemTitle: "नोंद बदलली आहे का याचा अंदाज का लावायचा?",
    problemLead:
      "पारंपरिक पोर्टल्स एकाच डेटाबेसवर विश्वास ठेवायला सांगतात. प्रमाणसेतू स्वतंत्र सार्वजनिक पुरावा जोडतो जो कोणीही तपासू शकतो.",
    readFullGuide: "इंटरअॅक्टिव्ह टप्प्याटप्प्याचे मार्गदर्शक पहा →",
    featuresTitle: "नोंद तपासण्यासाठी लागणारी प्रत्येक गोष्ट.",
    featuresLead: "नागरिक, कार्यालये आणि ऑडिटर्ससाठी सोपी साधने — क्रिप्टोग्राफी शिकण्याशिवाय.",
    securityEyebrow: "छेडछाड डेमो",
    securityTitle: "गुपचूप बदल कसे पकडले जातात ते पहा.",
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
