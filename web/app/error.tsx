"use client";

import React from "react";
import Link from "next/link";

export default function ErrorBoundary({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-xl mx-auto my-12 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-8 text-center space-y-4 shadow-[var(--shadow-card)]">
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--danger)]">
        Something went wrong
      </p>
      <h1 className="text-2xl sm:text-3xl font-bold text-[var(--ink)]">
        This page could not load
      </h1>
      <p className="text-sm sm:text-base text-[var(--muted)] leading-6">
        An unexpected error occurred in the browser. No real records were affected. You can retry or return to the home page.
      </p>
      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => reset()}
          className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] text-white text-sm font-semibold cursor-pointer transition-colors"
        >
          Try again
        </button>
        <Link
          href="/"
          className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--line)] bg-[var(--page)] hover:bg-[var(--soft)] text-[var(--ink)] text-sm font-semibold inline-flex items-center"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
