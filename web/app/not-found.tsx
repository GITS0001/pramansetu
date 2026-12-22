import React from "react";
import { RegisterButton, Stamp } from "@/src/components";

export default function NotFoundPage() {
  return (
    <div className="py-12 sm:py-16 max-w-2xl mx-auto">
      <div className="rounded-[2px] border border-[var(--line)] ps-accent-left ps-offset-shadow bg-[var(--card)] p-6 sm:p-10 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="font-mono text-sm font-bold text-[var(--accent-ink)]">HTTP 404</span>
          <Stamp label="NOT IN REGISTER" />
        </div>

        <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[var(--ink)]">
          We could not find that page in the register
        </h1>

        <p className="text-base text-[var(--text-secondary)] leading-[1.6] prose-measure">
          The address may have been mistyped or moved. You can return to the Pramansetu home page or go straight to the record verifier.
        </p>

        <div className="pt-2 flex flex-wrap gap-3">
          <RegisterButton href="/" variant="primary">
            Back to home
          </RegisterButton>
          <RegisterButton href="/verify" variant="ghost">
            Verify a record
          </RegisterButton>
        </div>
      </div>
    </div>
  );
}
