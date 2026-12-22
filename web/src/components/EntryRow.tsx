import React from "react";
import type { RegisterEntry } from "../api/client";
import { HashText } from "./HashText";
import { StatusTag } from "./StatusTag";

export interface EntryRowProps {
  entry: RegisterEntry;
  compact?: boolean;
  onSelect?: (entry: RegisterEntry) => void;
}

/** Single row item inside the Hero LogCard or compact mobile register list. */
export function EntryRow({ entry, compact = false, onSelect }: EntryRowProps) {
  return (
    <div
      onClick={onSelect ? () => onSelect(entry) : undefined}
      className={`py-3 px-3.5 flex flex-wrap items-center justify-between gap-2.5 border-b last:border-b-0 border-[var(--line)] ${
        onSelect ? "hover:bg-[var(--subtle)] cursor-pointer transition-colors" : ""
      }`}
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-bold text-[var(--accent-ink)]">
            {entry.numberLabel}
          </span>
          <span className="font-serif-heading text-sm sm:text-base font-bold text-[var(--ink)] truncate">
            {entry.title}
          </span>
        </div>
        {!compact ? (
          <p className="text-xs text-[var(--muted)]">
            {entry.office} · {entry.timestamp}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <HashText value={entry.hash} prefixChars={6} suffixChars={5} />
        <StatusTag status={entry.status} />
      </div>
    </div>
  );
}
