"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { COMMON_SHELL_I18N } from "@/lib/i18nCommon";

export default function ErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { lang } = useLanguage();
  const c = COMMON_SHELL_I18N[lang];

  return (
    <div className="max-w-xl mx-auto my-12 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center space-y-4 shadow-[var(--shadow-card)]">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--danger)]">
        {c.errorEyebrow}
      </p>
      <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
        {c.errorTitle}
      </h1>
      <p className="text-sm sm:text-base text-[var(--muted)] leading-6">
        {c.errorBody}
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] text-white text-sm font-semibold cursor-pointer transition-colors"
        >
          {c.errorRetry}
        </button>
        <Link
          href="/"
          className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--line)] bg-[var(--page)] hover:bg-[var(--soft)] text-[var(--ink)] text-sm font-semibold inline-flex items-center"
        >
          {c.errorHome}
        </Link>
      </div>
    </div>
  );
}
