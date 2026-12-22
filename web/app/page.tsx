"use client";

import React, { useEffect, useState } from "react";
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
import {
  EyeIcon,
  LayersIcon,
  PenToolIcon,
  ShieldCheckIcon,
} from "@/components/ui";
import { HOME_I18N, LANDING_I18N } from "@/lib/i18n";
import { DEMO_VIDEO_URL } from "@/lib/site";

export default function LandingPage() {
  const { lang } = useLanguage();
  const t = HOME_I18N[lang];
  const landing = LANDING_I18N[lang];
  const [workflowStep, setWorkflowStep] = useState(0);
  const stepIcons = [PenToolIcon, LayersIcon, EyeIcon, ShieldCheckIcon];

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
              eyebrow="Verification preview"
              title="Don't just trust. Verify."
              lead="Follow a sample document from its salted fingerprint to a signed snapshot. A valid check proves integrity and log inclusion — not factual truth."
            />
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/#security"
                className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-[var(--ink)] text-sm font-semibold inline-flex items-center gap-2"
              >
                <span>Explore security lab →</span>
              </Link>
              <Link
                href="/log"
                className="min-h-[44px] px-4 py-2 rounded-lg text-[var(--brand)] hover:underline text-sm font-semibold inline-flex items-center"
              >
                Browse public register
              </Link>
            </div>
          </div>
          <ProofConsole />
        </div>
      </Section>

      {/* 3. Real Benchmark Snapshot Bar */}
      <section
        id="trust-strip"
        aria-label="Verified benchmark snapshot"
        className="border-b border-[var(--line)] bg-[var(--panel)] py-6"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-4">
          <p className="flex items-center justify-center gap-2 font-mono text-xs font-semibold tracking-[0.08em] text-[var(--muted)]">
            <span className="size-1.5 rounded-full bg-[#0d9488]" aria-hidden="true" />
            MEASURED BENCHMARKS <span className="text-[var(--brand)]">/ SYNTHETIC PROTOTYPE DATA</span>
          </p>
          <dl className="grid grid-cols-2 gap-y-5 text-center sm:grid-cols-4">
            <div className="px-2">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)]">
                0.125 s
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                100,000 Merkle appends
              </dt>
            </div>
            <div className="px-2 sm:border-l sm:border-[var(--line)]">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)]">
                17 nodes
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                Proof size at 100k entries
              </dt>
            </div>
            <div className="px-2 sm:border-l sm:border-[var(--line)]">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)]">
                3.04 ms
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                Browser verifier check
              </dt>
            </div>
            <div className="px-2 sm:border-l sm:border-[var(--line)]">
              <dd className="text-2xl sm:text-[28px] font-bold tracking-tight text-[var(--ink)]">
                20 / 20
              </dd>
              <dt className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
                Clean runs, 0 false alerts
              </dt>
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
            title="Trust shouldn't be a guessing game."
            lead="Traditional records ask citizens and auditors to trust a single database. Pramansetu adds an independent, append-only proof trail."
            centered
          />
          <ComparisonTable />
        </Reveal>
      </Section>

      {/* 5. Interactive How It Works + System Architecture SVG */}
      <Section id="how-it-works" variant="white" ariaLabelledby="how-it-works-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="how-it-works-heading"
            eyebrow={t.howItWorksCta}
            title={t.howItWorksTitle}
            lead={t.howItWorksSubtitle}
            centered
          />

          <div
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            aria-label="Interactive workflow steps"
          >
            {t.steps.map((step, idx) => {
              const Icon = stepIcons[idx] || ShieldCheckIcon;
              const active = workflowStep === idx;
              return (
                <button
                  key={step.title}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setWorkflowStep(idx)}
                  className={`rounded-2xl border p-4 text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    active
                      ? "border-[#60a5fa] bg-[var(--wash)] text-[var(--brand)]"
                      : "border-[var(--line)] bg-[var(--panel)] text-[var(--ink)] hover:bg-[var(--soft)]"
                  }`}
                >
                  <span
                    className={`grid size-9 place-items-center rounded-lg shrink-0 ${
                      active
                        ? "bg-[#2563eb] text-white"
                        : "bg-[var(--soft)] text-[var(--muted)]"
                    }`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="font-semibold text-sm sm:text-base">{step.title}</span>
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="rounded-2xl border border-[var(--line)] bg-[var(--page)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-1.5 prose-measure">
              <p className="text-lg font-bold text-[var(--ink)]">
                {t.steps[workflowStep]?.title}
              </p>
              <p className="text-base text-[var(--muted)] leading-[1.6]">
                {t.steps[workflowStep]?.body}
              </p>
            </div>
            <Link
              href="/how-it-works"
              className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-sm font-semibold text-[var(--brand)] inline-flex items-center"
            >
              Read full guide &amp; glossary →
            </Link>
          </div>

          <SystemArchitectureDiagram diagram={landing.diagram} />
        </Reveal>
      </Section>

      {/* 6. Interactive Bento Features Grid */}
      <Section id="features" variant="pale" ariaLabelledby="features-heading">
        <Reveal className="space-y-10">
          <SectionHeading
            id="features-heading"
            eyebrow={landing.features.eyebrow}
            title="Built to make trust verifiable."
            lead="Tools to check a record, trace its history, and inspect the evidence for yourself."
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
            eyebrow="Security lab"
            title="See what happens when trust is broken."
            lead="Compare synthetic evidence side by side and see which check raises an alert — or launch the live backend attack lab."
            centered
          />
          <SecuritySimulator />
        </Reveal>
      </Section>

      {/* 8. Interactive Mobile App Phone UI Preview (from Figma) */}
      <Section id="mobile" variant="pale" ariaLabel="Mobile app preview">
        <Reveal>
          <MobileAppPreview />
        </Reveal>
      </Section>

      {/* 9. Who it's for */}
      <Section id="see-it-work" variant="white" ariaLabelledby="who-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="who-heading"
            eyebrow="Who it's for"
            title="One standard of proof."
            lead="Clear evidence for everyone who issues, uses, or oversees public records."
            centered
          />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Citizens",
                body: "Check a QR code, proof file, or record hash offline on your own device without creating an account.",
                cta: "Verify a record",
                href: "/verify",
                Icon: ShieldCheckIcon,
              },
              {
                title: "Departments",
                body: "Issue synthetic records, generate scannable QR proof packages, and append linked corrections or revocations.",
                cta: "Open department portal",
                href: "/department",
                Icon: PenToolIcon,
              },
              {
                title: "Auditors",
                body: "Monitor mirrored log entries, inspect checkpoint timelines, and review redacted tampering alerts.",
                cta: "Open monitor dashboard",
                href: "/monitor",
                Icon: EyeIcon,
              },
            ].map(({ title, body, cta, href, Icon }) => (
              <article
                key={title}
                className="rounded-2xl border border-[var(--line)] bg-[var(--page)] p-6 flex flex-col justify-between gap-5 shadow-[var(--shadow-card)]"
              >
                <div className="space-y-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-[var(--wash)] text-[var(--brand)]">
                    <Icon size={20} />
                  </span>
                  <h3 className="text-xl font-bold text-[var(--ink)]">{title}</h3>
                  <p className="text-sm sm:text-base text-[var(--muted)] leading-6">{body}</p>
                </div>
                <Link
                  href={href}
                  className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-sm font-semibold text-[var(--ink)] inline-flex items-center self-start"
                >
                  {cta} →
                </Link>
              </article>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* 10. FAQ */}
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

      {/* 11. Closing CTA */}
      <FinalCta />

      <BackToTop />
    </div>
  );
}
