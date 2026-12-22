"use client";

import React, { useEffect, useState } from "react";
import { CheckIcon, FileTextIcon, ShieldCheckIcon } from "@/components/ui/Icons";
import { LayersIcon, LockIcon } from "@/components/ui/Illustrations";

const PIPELINE_STEPS = [
  { title: "Record received", value: "demo-income-cert.json", icon: "file" },
  { title: "Fingerprint computed", value: "SHA-256 · a80b…9d91", icon: "lock" },
  { title: "Added to trust log", value: "Leaf #17 · Merkle proof", icon: "tree" },
  { title: "Proof checked", value: "Integrity & inclusion match", icon: "shield" },
] as const;

export function MiniMerkleSvg({ leaf = 1 }: { leaf?: number }) {
  const nodes = [
    [110, 21],
    [57, 69],
    [163, 69],
    [31, 117],
    [83, 117],
    [137, 117],
    [189, 117],
  ] as const;
  const active = [0, leaf < 2 ? 1 : 2, leaf + 3];
  const edges = [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ] as const;

  return (
    <svg
      role="img"
      aria-label={`Merkle tree illustration highlighting leaf ${leaf + 1} and its path to the signed root`}
      viewBox="0 0 220 147"
      className="mx-auto w-full max-w-[220px] overflow-visible"
    >
      {edges.map(([a, b]) => (
        <path
          key={b}
          d={`M${nodes[a][0]} ${nodes[a][1]}V${(nodes[a][1] + nodes[b][1]) / 2}H${nodes[b][0]}V${nodes[b][1]}`}
          fill="none"
          stroke={active.includes(a) && active.includes(b) ? "#2563eb" : "var(--line)"}
          strokeWidth="1.75"
        />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <rect
            x="-12"
            y="-12"
            width="24"
            height="24"
            rx="6"
            fill={i === 0 ? "#2563eb" : active.includes(i) ? "var(--wash)" : "var(--panel)"}
            stroke={active.includes(i) ? "#2563eb" : "var(--line)"}
            strokeWidth="1.5"
          />
          <path
            d={i === 0 ? "m-4 0 3 3 5-6" : "M-4 -2h8m-8 4h8"}
            stroke={i === 0 ? "#ffffff" : "var(--brand)"}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      ))}
      <text
        x="110"
        y="144"
        textAnchor="middle"
        fill="var(--muted)"
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        LEAF #{14 + leaf}
      </text>
    </svg>
  );
}

function StepIcon({ name }: { name: string }) {
  if (name === "file") return <FileTextIcon size={16} />;
  if (name === "lock") return <LockIcon size={16} />;
  if (name === "tree") return <LayersIcon size={16} />;
  return <ShieldCheckIcon size={16} />;
}

/**
 * Interactive Verification Pipeline preview card inspired by the Figma Make design.
 * Cycles gently between the 4 steps unless prefers-reduced-motion is enabled.
 */
export function ProofConsole() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setStep((s) => (s + 1) % 4), 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 -inset-y-6 -z-10 rounded-[36px] bg-[#659bff]/15 blur-3xl"
      />
      <div className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-hidden shadow-[var(--shadow-offset)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] px-4 py-3.5 sm:px-5">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[var(--ink)]">
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <i className="size-2.5 rounded-full bg-[#f29c9f] inline-block" />
              <i className="size-2.5 rounded-full bg-[#edbd68] inline-block" />
              <i className="size-2.5 rounded-full bg-[#79cdaa] inline-block" />
            </span>
            <span className="h-4 w-px bg-[var(--line)]" />
            <span>Verification pipeline</span>
          </div>
          <span className="rounded-md border border-[var(--line)] bg-[var(--page)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--muted)]">
            SYNTHETIC PREVIEW
          </span>
        </div>

        <div className="grid gap-4 p-4 sm:grid-cols-[1.15fr_1fr] sm:p-5">
          <ol className="space-y-2.5">
            {PIPELINE_STEPS.map((w, i) => (
              <li
                key={w.title}
                onClick={() => setStep(i)}
                className={`flex items-center gap-3 rounded-xl border p-2.5 cursor-pointer transition-colors duration-200 ${
                  i === step
                    ? "border-[#60a5fa] bg-[var(--wash)]"
                    : "border-[var(--line)] bg-[var(--page)]"
                }`}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                    i === 3
                      ? "bg-[var(--safe)] text-[var(--good)]"
                      : "bg-[var(--wash)] text-[var(--brand)]"
                  }`}
                >
                  <StepIcon name={w.icon} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold leading-tight text-[var(--ink)]">{w.title}</p>
                  <p className="mt-0.5 text-xs text-[var(--muted)] truncate">{w.value}</p>
                </div>
                <CheckIcon size={15} className="text-[var(--good)]" />
              </li>
            ))}
          </ol>

          <div className="ps-dots flex min-h-[196px] flex-col justify-between rounded-xl border border-[var(--line)] bg-[var(--page)] p-3">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-md border border-[var(--line)] bg-[var(--panel)] px-2 py-1 font-mono text-[11px] font-semibold text-[var(--muted)]">
              <LayersIcon size={13} /> MERKLE TREE
            </span>
            <MiniMerkleSvg leaf={step} />
            <span className="rounded-md border border-[var(--line)] bg-[var(--panel)] px-2 py-1 text-center font-mono text-xs text-[var(--muted)]">
              Root: 9de3…deedeb
            </span>
          </div>
        </div>

        <div className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--safe-border)] bg-[var(--safe)] px-3.5 py-2.5 text-sm text-[var(--good)] sm:mx-5 sm:mb-5">
          <span className="flex items-center gap-2 font-semibold">
            <ShieldCheckIcon size={17} /> Proof matches log snapshot
          </span>
          <span className="flex items-center gap-1.5 font-mono text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-[#16a34a] motion-safe:animate-[proof-pulse_2s_infinite]" />
            4 CHECKS PASSED
          </span>
        </div>
      </div>
    </div>
  );
}
