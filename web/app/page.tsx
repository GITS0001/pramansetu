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
  SystemArchitectureDiagram,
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
      "Follow a sample document from its salted fingerprint to a signed snapshot. A valid check proves integrity and log inclusion — not factual truth.",
    exploreLab: "Explore security lab →",
    browseLog: "Browse public register",
    benchLabel: "MEASURED BENCHMARKS",
    benchSub: "/ SYNTHETIC PROTOTYPE DATA",
    bench1: "100,000 Merkle appends",
    bench2: "Proof size at 100k entries",
    bench3: "Browser verifier check",
    bench4: "Clean runs, 0 false alerts",
    problemTitle: "Trust shouldn't be a guessing game.",
    problemLead:
      "Traditional records ask citizens and auditors to trust a single database. Pramansetu adds an independent, append-only proof trail.",
    readFullGuide: "Open interactive flowchart & glossary →",
    featuresTitle: "Built to make trust verifiable.",
    featuresLead:
      "Tools to check a record, trace its history, and inspect the evidence for yourself.",
    securityEyebrow: "Security lab",
    securityTitle: "See what happens when trust is broken.",
    securityLead:
      "Compare synthetic evidence side by side and see which check raises an alert — or launch the live backend attack lab.",
  },
  hi: {
    previewEyebrow: "सत्यापन प्रीव्यू",
    previewTitle: "केवल भरोसा न करें। सत्यापित करें।",
    previewLead:
      "सैंपल दस्तावेज़ के सॉल्टेड फ़िंगरप्रिंट से हस्ताक्षरित स्नैपशॉट तक का सफ़र देखें। सफल जांच अखंडता और लॉग समावेशन सिद्ध करती है — तथ्य की सत्यता नहीं।",
    exploreLab: "सिक्योरिटी लैब देखें →",
    browseLog: "सार्वजनिक रजिस्टर देखें",
    benchLabel: "मापे गए बेंचमार्क",
    benchSub: "/ सिंथेटिक प्रोटोटाइप डेटा",
    bench1: "100,000 मर्कल प्रविष्टियाँ",
    bench2: "1 लाख रिकॉर्ड पर प्रूफ़ आकार",
    bench3: "ब्राउज़र वेरिफायर जांच",
    bench4: "क्लीन रन, 0 फ़ॉल्स अलर्ट",
    problemTitle: "भरोसा अंदाज़े पर नहीं होना चाहिए।",
    problemLead:
      "पारंपरिक रिकॉर्ड नागरिकों से एक ही डेटाबेस पर भरोसा करने को कहते हैं। प्रमाणसेतु स्वतंत्र अपेंड-ओनली प्रमाण जोड़ता है।",
    readFullGuide: "इंटरैक्टिव फ़्लोचार्ट और शब्दावली देखें →",
    featuresTitle: "भरोसे को सत्यापित करने के लिए निर्मित।",
    featuresLead: "रिकॉर्ड जांचने, इतिहास देखने और प्रमाण खुद परखने के लिए उपकरण।",
    securityEyebrow: "सिक्योरिटी लैब",
    securityTitle: "देखें क्या होता है जब छेड़छाड़ होती है।",
    securityLead:
      "सिंथेटिक साक्ष्य की तुलना करें और देखें कौन सी जांच अलर्ट उठाती है — या लाइव अटैक लैब चलाएँ।",
  },
  mr: {
    previewEyebrow: "पडताळणी प्रीव्ह्यू",
    previewTitle: "फक्त विश्वास ठेवू नका. सत्यापित करा.",
    previewLead:
      "नमुना कागदपत्राच्या सॉल्टेड फिंगरप्रिंटपासून स्वाक्षरी केलेल्या स्नॅपशॉटपर्यंतचा प्रवास पहा. वैध तपासणी अखंडता सिद्ध करते — तथ्याची सत्यता नाही.",
    exploreLab: "सिक्युरिटी लॅब पहा →",
    browseLog: "सार्वजनिक रजिस्टर पहा",
    benchLabel: "मोजलेले बेंचमार्क",
    benchSub: "/ सिंथेटिक प्रोटोटाइप डेटा",
    bench1: "100,000 मर्कल नोंदी",
    bench2: "1 लाख नोंदींवर पुरावा आकार",
    bench3: "ब्राउझर वेरिफायर तपासणी",
    bench4: "क्लीन रन, 0 चुकीचे अलर्ट",
    problemTitle: "विश्वास अंदाजावर नसावा.",
    problemLead:
      "पारंपरिक नोंदी एकाच डेटाबेसवर विश्वास ठेवायला सांगतात. प्रमाणसेतू स्वतंत्र अपेंड-ओनली पुरावा साखळी जोडतो.",
    readFullGuide: "इंटरअॅक्टिव्ह फ्लोचार्ट आणि शब्दकोश पहा →",
    featuresTitle: "विश्वास सत्यापित करण्यासाठी तयार केलेले.",
    featuresLead: "नोंद तपासण्यासाठी, इतिहास पाहण्यासाठी आणि पुरावा स्वतः पडताळण्यासाठी साधने.",
    securityEyebrow: "सिक्युरिटी लॅब",
    securityTitle: "छेडछाड झाल्यावर काय होते ते पहा.",
    securityLead:
      "सिंथेटिक पुराव्यांची तुलना करा आणि कोणती तपासणी अलर्ट देते ते पहा — किंवा लाइव्ह अटॅक लॅब चालवा.",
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
    <div>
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
        aria-label="Verified benchmark snapshot"
        className="border-b border-[var(--line)] bg-[var(--panel)] py-7"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <p className="flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-[0.08em] text-[var(--muted)]">
            <span className="size-1.5 rounded-full bg-[var(--saffron)]" aria-hidden="true" />
            {p.benchLabel} <span className="text-[var(--brand)]">{p.benchSub}</span>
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
        </Reveal>
      </Section>

      {/* 5. System Architecture Diagram (clean, non-repetitive) */}
      <Section id="how-it-works" variant="white" ariaLabelledby="how-it-works-heading">
        <Reveal className="space-y-7">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading
              id="how-it-works-heading"
              eyebrow={t.howItWorksCta}
              title={t.howItWorksTitle}
              lead={t.howItWorksSubtitle}
            />
            <Link
              href="/how-it-works"
              className="min-h-[44px] px-4 py-2 rounded-xl border border-[var(--line)] bg-[var(--page)] hover:bg-[var(--soft)] text-sm font-semibold text-[var(--brand)] inline-flex items-center transition-colors"
            >
              {p.readFullGuide}
            </Link>
          </div>
          <SystemArchitectureDiagram diagram={landing.diagram} />
        </Reveal>
      </Section>

      {/* 6. Interactive 4x2 Features Grid */}
      <Section id="features" variant="pale" ariaLabelledby="features-heading">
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

      {/* 7. Interactive Security Lab Simulator */}
      <Section id="security" variant="white" ariaLabelledby="security-heading">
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

      {/* 8. Interactive Mobile App Phone UI Preview */}
      <Section id="mobile" variant="pale" ariaLabel="Mobile app preview">
        <Reveal>
          <MobileAppPreview />
        </Reveal>
      </Section>

      {/* 9. FAQ */}
      <Section id="faq" variant="white" ariaLabelledby="faq-heading">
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

      {/* 10. Closing CTA */}
      <FinalCta />

      <BackToTop />
    </div>
  );
}
