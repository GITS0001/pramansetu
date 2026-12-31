"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PramansetuFlowchart } from "@/components/PramansetuFlowchart";
import { HOW_IT_WORKS_I18N } from "@/lib/i18nCommon";
import { RegisterButton, Stamp, StepCard } from "@/src/components";

export default function HowItWorksPage() {
  const { lang } = useLanguage();
  const c = HOW_IT_WORKS_I18N[lang];

  return (
    <div className="space-y-12">
      {/* Header */}
      <header className="space-y-4 border-b border-[var(--line)] pb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[var(--accent-ink)] border-l-2 border-[var(--accent)] pl-3">
            {c.eyebrow}
          </p>
          <Stamp label={c.stamp} />
        </div>
        <h1 className="font-serif-heading text-3xl sm:text-5xl font-bold text-[var(--ink)] leading-tight">
          {c.title}
        </h1>
        <p className="text-base sm:text-lg text-[var(--text-secondary)] prose-measure leading-[1.6]">
          {c.lead}
        </p>
      </header>

      {/* Interactive end-to-end flowchart */}
      <section aria-labelledby="flowchart-title" className="space-y-4">
        <div className="space-y-2">
          <h2 id="flowchart-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            {c.flowchartTitle}
          </h2>
          <p className="text-base text-[var(--text-secondary)] prose-measure">
            {c.flowchartLead}
          </p>
        </div>
        <PramansetuFlowchart />
      </section>

      {/* 3 sequence steps */}
      <section aria-labelledby="three-steps-title" className="space-y-5">
        <h2 id="three-steps-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
          {c.threeStepsTitle}
        </h2>
        <ol className="grid grid-cols-1 min-[820px]:grid-cols-3 gap-5">
          {c.steps.map((step, i) => (
            <StepCard
              key={i}
              stepNumber={i + 1}
              title={step.title}
              description={step.description}
            />
          ))}
        </ol>
      </section>

      {/* Simple inline-SVG Merkle tree diagram */}
      <section aria-labelledby="merkle-explainer-title" className="space-y-4">
        <div className="space-y-2">
          <h2 id="merkle-explainer-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            {c.merkleTitle}
          </h2>
          <p className="text-base text-[var(--text-secondary)] prose-measure">
            {c.merkleLeadBefore}
            <strong>{c.merkleLeadStrong}</strong>
            {c.merkleLeadAfter}
          </p>
        </div>

        <figure className="space-y-3">
          <div
            tabIndex={0}
            role="region"
            aria-label={c.merkleRegionAria}
            className="w-full overflow-x-auto rounded-2xl border border-[var(--line)] ps-offset-shadow bg-[var(--panel)] p-4 sm:p-6"
          >
            <svg
              viewBox="0 0 740 310"
              role="img"
              aria-label={c.merkleSvgAria}
              className="min-w-[660px] w-full h-auto block font-sans"
            >
              {/* Connector lines */}
              <line x1="200" y1="146" x2="370" y2="68" stroke="var(--diag-amber)" strokeWidth="2" strokeDasharray="5 3" />
              <line x1="540" y1="146" x2="370" y2="68" stroke="var(--diag-accent)" strokeWidth="2.5" />

              <line x1="115" y1="242" x2="200" y2="186" stroke="var(--line-strong)" strokeWidth="1.5" />
              <line x1="285" y1="242" x2="200" y2="186" stroke="var(--line-strong)" strokeWidth="1.5" />
              <line x1="455" y1="242" x2="540" y2="186" stroke="var(--diag-amber)" strokeWidth="2" strokeDasharray="5 3" />
              <line x1="625" y1="242" x2="540" y2="186" stroke="var(--diag-accent)" strokeWidth="2.5" />

              {/* Top: Signed Log Head */}
              <rect
                x="240"
                y="18"
                width="260"
                height="52"
                rx="2"
                fill="var(--diag-node-bg)"
                stroke="var(--diag-stroke)"
                strokeWidth="2"
              />
              <text x="370" y="39" textAnchor="middle" fill="var(--ink)" fontSize="13.5" fontWeight="700">
                {c.svgHeadTitle}
              </text>
              <text x="370" y="57" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontFamily="monospace">
                root: 9de329c9…29deedeb
              </text>

              {/* Level 1 Left: Proof Hash 2 (Sibling branch) */}
              <rect
                x="105"
                y="142"
                width="190"
                height="46"
                rx="2"
                fill="var(--status-warning-bg)"
                stroke="var(--diag-amber)"
                strokeWidth="2"
              />
              <text x="200" y="162" textAnchor="middle" fill="var(--status-warning-text)" fontSize="12.5" fontWeight="700">
                {c.svgSibling2}
              </text>
              <text x="200" y="178" textAnchor="middle" fill="var(--status-warning-text)" fontSize="11" fontFamily="monospace">
                46f94c0d…81d26e44
              </text>

              {/* Level 1 Right: Computed Parent */}
              <rect
                x="445"
                y="142"
                width="190"
                height="46"
                rx="2"
                fill="var(--verified-bg)"
                stroke="var(--verified-border)"
                strokeWidth="2"
              />
              <text x="540" y="162" textAnchor="middle" fill="var(--verified)" fontSize="12.5" fontWeight="700">
                {c.svgComputed}
              </text>
              <text x="540" y="178" textAnchor="middle" fill="var(--verified)" fontSize="11" fontFamily="monospace">
                hash(#0016 + #0017)
              </text>

              {/* Leaf 1 */}
              <rect x="40" y="242" width="150" height="46" rx="2" fill="var(--diag-node-alt)" stroke="var(--line-strong)" strokeWidth="1.25" />
              <text x="115" y="262" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="600">
                {c.svgEntryPrefix} #0014
              </text>
              <text x="115" y="278" textAnchor="middle" fill="var(--muted)" fontSize="10.5">
                {c.svgNotNeeded}
              </text>

              {/* Leaf 2 */}
              <rect x="210" y="242" width="150" height="46" rx="2" fill="var(--diag-node-alt)" stroke="var(--line-strong)" strokeWidth="1.25" />
              <text x="285" y="262" textAnchor="middle" fill="var(--ink)" fontSize="12" fontWeight="600">
                {c.svgEntryPrefix} #0015
              </text>
              <text x="285" y="278" textAnchor="middle" fill="var(--muted)" fontSize="10.5">
                {c.svgNotNeeded}
              </text>

              {/* Leaf 3: Proof Sibling #1 */}
              <rect
                x="380"
                y="242"
                width="150"
                height="46"
                rx="2"
                fill="var(--status-warning-bg)"
                stroke="var(--diag-amber)"
                strokeWidth="2"
              />
              <text x="455" y="262" textAnchor="middle" fill="var(--status-warning-text)" fontSize="12" fontWeight="700">
                {c.svgSibling1}
              </text>
              <text x="455" y="278" textAnchor="middle" fill="var(--status-warning-text)" fontSize="10.5" fontFamily="monospace">
                843e95a6…0017fe12
              </text>

              {/* Leaf 4: Your Record */}
              <rect
                x="550"
                y="242"
                width="150"
                height="46"
                rx="2"
                fill="var(--verified-bg)"
                stroke="var(--diag-accent)"
                strokeWidth="2.25"
              />
              <text x="625" y="262" textAnchor="middle" fill="var(--verified)" fontSize="12.5" fontWeight="700">
                {c.svgYourRecord}
              </text>
              <text x="625" y="278" textAnchor="middle" fill="var(--verified)" fontSize="10.5" fontFamily="monospace">
                a80bf5a9…cb959d91
              </text>
            </svg>
          </div>
          <figcaption className="text-xs sm:text-sm text-[var(--muted)]">
            {c.merkleCaption}
          </figcaption>
        </figure>
      </section>

      {/* Plain-language glossary */}
      <section aria-labelledby="glossary-title" className="space-y-5">
        <h2 id="glossary-title" className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)]">
          {c.glossaryTitle}
        </h2>
        <dl className="grid grid-cols-1 min-[820px]:grid-cols-2 gap-5">
          {c.glossary.map((item) => (
            <div
              key={item.term}
              className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6 space-y-2 shadow-[var(--shadow-card)]"
            >
              <dt className="text-lg font-bold text-[var(--ink)]">{item.term}</dt>
              <dd className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.6]">{item.plain}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Honest boundary note + CTAs */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 shadow-[var(--shadow-card)]">
        <div className="space-y-2 prose-measure">
          <h2 className="font-serif-heading text-2xl font-bold text-[var(--ink)]">
            {c.ctaTitle}
          </h2>
          <p className="text-base text-[var(--text-secondary)]">
            {c.ctaBody}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <RegisterButton href="/verify" variant="primary">
            {c.ctaVerify}
          </RegisterButton>
          <RegisterButton href="/log" variant="ghost">
            {c.ctaLog}
          </RegisterButton>
        </div>
      </section>
    </div>
  );
}
