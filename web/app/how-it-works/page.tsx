"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PramansetuFlowchart } from "@/components/PramansetuFlowchart";
import { HOW_IT_WORKS_I18N } from "@/lib/i18nCommon";
import { RegisterButton, Stamp } from "@/src/components";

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

      {/* Link to optional live proof-path view (replaces duplicate static 3-step & Merkle SVG) */}
      <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-[var(--shadow-card)]">
        <div className="space-y-1 max-w-xl">
          <h2 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
            {c.merkleTitle}
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.6]">
            {c.merkleLeadBefore}
            <strong>{c.merkleLeadStrong}</strong>
            {c.merkleLeadAfter}
          </p>
        </div>
        <RegisterButton href="/tree" variant="ghost">
          Open live proof path →
        </RegisterButton>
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
