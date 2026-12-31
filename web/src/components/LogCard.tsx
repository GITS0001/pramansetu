"use client";

import React from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { LOG_EXPLORER_I18N } from "@/lib/i18nCommon";
import { SAMPLE_REGISTER_ENTRIES, type RegisterEntry } from "../api/client";
import { EntryRow } from "./EntryRow";
import { Stamp } from "./Stamp";

export interface LogCardProps {
  entries?: RegisterEntry[];
  onSelectEntry?: (entry: RegisterEntry) => void;
}

/**
 * Signature Sealed Register ledger card for the landing page hero:
 * 2px corners, 1px warm rule, 4px saffron-vermilion left border,
 * hard offset shadow (6px 6px 0 var(--line)), 4 sample entries, and rotated LOGGED stamp.
 */
export function LogCard({ entries = SAMPLE_REGISTER_ENTRIES.slice(0, 4), onSelectEntry }: LogCardProps) {
  const { lang } = useLanguage();
  const l = LOG_EXPLORER_I18N[lang];

  return (
    <aside
      aria-label={l.tableCaption}
      className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-offset)]"
    >
      <div className="px-4 py-3.5 border-b border-[var(--line)] bg-[var(--page)] flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-base font-bold text-[var(--ink)]">
            {lang === "hi"
              ? "भारत ट्रस्ट लॉग · सार्वजनिक रजिस्टर"
              : lang === "mr"
                ? "भारत ट्रस्ट लॉग · सार्वजनिक रजिस्टर"
                : "Bharat Trust Log · Public Register"}
          </p>
          <p className="text-xs text-[var(--muted)]">
            {l.eyebrow}
          </p>
        </div>
        <Stamp label={l.stampLogged} />
      </div>

      <div>
        {entries.map((entry) => (
          <EntryRow key={entry.index} entry={entry} compact onSelect={onSelectEntry} />
        ))}
      </div>

      <div className="px-4 py-2.5 border-t border-[var(--line)] bg-[var(--page)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span className="font-mono">Head #0018 · Merkle root 9de329…deedeb</span>
        <Link
          href="/log"
          className="font-semibold text-[var(--brand)] underline underline-offset-4 hover:text-[var(--ink)]"
        >
          {lang === "hi" ? "लॉग एक्सप्लोरर खोलें →" : lang === "mr" ? "लॉग एक्सप्लोरर उघडा →" : "Open log explorer →"}
        </Link>
      </div>
    </aside>
  );
}
