"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertTriangleIcon,
  FileTextIcon,
  RefreshIcon,
  ShieldCheckIcon,
} from "@/components/ui/Icons";
import { EyeIcon, LayersIcon, LockIcon } from "@/components/ui/Illustrations";

const SCENARIOS = [
  {
    id: "tamper",
    label: "Record Tampering",
    icon: "lock",
    alert: "Fingerprint mismatch (RECORD_TAMPERED)",
    explanation: "The stored record no longer matches the salted fingerprint recorded in the log.",
    original: "Commitment: a80b…9d91",
    manipulated: "Commitment: d91c…204b",
    evidence: "Logged leaf #17 holds a80b…9d91",
  },
  {
    id: "delete",
    label: "Record Deletion",
    icon: "file",
    alert: "Record missing (RECORD_DELETED)",
    explanation: "The department database no longer returns a record that is present in the monitor's mirrored log.",
    original: "Leaf #17 present in dept DB",
    manipulated: "Row missing from dept DB",
    evidence: "Previously signed snapshot #18 includes leaf #17",
  },
  {
    id: "backdate",
    label: "Backdating",
    icon: "refresh",
    alert: "Date mismatch (BACKDATED)",
    explanation: "The claimed date predates the first trusted log snapshot containing this record.",
    original: "Snapshot time: 21 Dec 2026",
    manipulated: "Claimed date: 21 Nov 2026",
    evidence: "First observed inclusion: 21 Dec 2026",
  },
  {
    id: "forge",
    label: "Forged Issuer",
    icon: "alert",
    alert: "Key check failed (BAD_ISSUER_SIGNATURE)",
    explanation: "The presented signature does not validate against the registered department key.",
    original: "Registered key: rev-k1",
    manipulated: "Unrecognized key: rogue-99",
    evidence: "Ed25519 signature verification rejected",
  },
  {
    id: "silent",
    label: "Silent Correction",
    icon: "eye",
    alert: "Version link missing",
    explanation: "Changed content was overwritten in place instead of appending a linked correction entry.",
    original: "v1 -> v2 signed correction link",
    manipulated: "v1 overwritten in place",
    evidence: "Committed v1 hash no longer matches local copy",
  },
  {
    id: "split",
    label: "Split-View Attack",
    icon: "layers",
    alert: "Conflicting snapshots (SPLIT_VIEW)",
    explanation: "Two independent observers see different root hashes at the exact same log size.",
    original: "Snapshot #18 · 9de3…eedeb",
    manipulated: "Snapshot #18 · 6e01…ab94",
    evidence: "Same log size, two signed roots",
  },
] as const;

function ScenarioIcon({ name, size = 16 }: { name: string; size?: number }) {
  if (name === "file") return <FileTextIcon size={size} />;
  if (name === "refresh") return <RefreshIcon size={size} />;
  if (name === "eye") return <EyeIcon size={size} />;
  if (name === "layers") return <LayersIcon size={size} />;
  if (name === "lock") return <LockIcon size={size} />;
  return <AlertTriangleIcon size={size} />;
}

/**
 * Interactive synthetic attack simulator inspired by Figma Make's Security Lab,
 * with a direct link to the live backend /attack lab.
 */
export function SecuritySimulator() {
  const [tab, setTab] = useState(0);
  const [simulated, setSimulated] = useState(-1);
  const active = simulated === tab;
  const sc = SCENARIOS[tab];

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-offset)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-5 py-3.5">
        <span className="flex items-center gap-2 font-semibold text-[var(--ink)]">
          <AlertTriangleIcon size={18} className="text-[var(--brand)]" />
          Security simulator
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-[var(--wash)] border border-[var(--accent-border)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--brand)]">
            DEMO MODE · SYNTHETIC
          </span>
          <Link
            href="/attack"
            className="text-xs font-semibold text-[var(--brand)] underline underline-offset-4 hover:text-[var(--ink)]"
          >
            Run on live backend →
          </Link>
        </div>
      </div>

      <div
        role="group"
        aria-label="Simulated attack scenarios"
        className="flex flex-wrap gap-2 border-b border-[var(--line)] p-4 sm:px-5 bg-[var(--page)]/60"
      >
        {SCENARIOS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={i === tab}
            onClick={() => {
              setTab(i);
              setSimulated(-1);
            }}
            className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors cursor-pointer ${
              i === tab
                ? "border-[#60a5fa] bg-[var(--wash)] text-[var(--brand)]"
                : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]"
            }`}
          >
            <ScenarioIcon name={s.icon} size={15} />
            <span>{s.label}</span>
          </button>
        ))}
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--line)] bg-[var(--page)] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
              <ScenarioIcon name={sc.icon} size={16} />
              Original state
            </p>
            <p className="mt-2.5 font-mono text-sm text-[var(--text-secondary)] break-words">
              {sc.original}
            </p>
          </div>

          <div
            className={`rounded-xl border p-4 transition-colors ${
              active
                ? "border-[var(--alert-border)] bg-[var(--alert)] text-[var(--danger)]"
                : "border-[var(--line)] bg-[var(--page)] text-[var(--ink)]"
            }`}
          >
            <p className="flex items-center gap-2 text-sm font-semibold">
              {active ? <AlertTriangleIcon size={16} /> : <ScenarioIcon name={sc.icon} size={16} />}
              Manipulated state
            </p>
            <p className="mt-2.5 font-mono text-sm break-words">
              {active ? sc.manipulated : "Click 'Simulate attack' to compare"}
            </p>
          </div>
        </div>

        <div
          role="status"
          aria-live="polite"
          className={`rounded-xl border p-4 transition-colors ${
            active
              ? "border-[var(--alert-border)] bg-[var(--alert)] text-[var(--danger)]"
              : "border-[var(--line)] bg-[var(--soft)] text-[var(--text-secondary)]"
          }`}
        >
          <p className="flex items-center gap-2 font-semibold">
            {active ? <AlertTriangleIcon size={18} /> : <ShieldCheckIcon size={18} className="text-[var(--good)]" />}
            <span>{active ? sc.alert : `${sc.label} · Ready to simulate`}</span>
          </p>
          <p className="mt-1.5 text-sm leading-6">
            {active
              ? sc.explanation
              : "This preview uses preset synthetic examples and does not alter any real records."}
          </p>
          {active ? (
            <p className="mt-2 font-mono text-xs sm:text-sm font-semibold">
              Evidence: {sc.evidence}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setSimulated(tab)}
            className="min-h-[44px] px-4 py-2 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors"
          >
            <AlertTriangleIcon size={16} />
            <span>Simulate attack</span>
          </button>
          <button
            type="button"
            onClick={() => setSimulated(-1)}
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] hover:bg-[var(--soft)] text-[var(--ink)] text-sm font-semibold cursor-pointer transition-colors"
          >
            Reset preview
          </button>
          <Link
            href="/attack"
            className="min-h-[44px] px-4 py-2 rounded-lg border border-[var(--line)] bg-[var(--soft)] hover:bg-[var(--hover)] text-[var(--ink)] text-sm font-semibold inline-flex items-center gap-2"
          >
            Open live attack lab →
          </Link>
        </div>
      </div>
    </div>
  );
}
