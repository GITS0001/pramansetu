"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  CameraIcon,
  FileTextIcon,
  RefreshIcon,
  ShieldCheckIcon,
  WifiOffIcon,
} from "@/components/ui/Icons";
import { EyeIcon, LayersIcon, LockIcon } from "@/components/ui/Illustrations";
import { MiniMerkleSvg } from "./ProofConsole";

/**
 * Perfectly uniform 4x2 grid (equal width AND equal height across every single card):
 *   Desktop (lg): 4 columns x 2 rows
 *   Tablet  (sm): 2 columns x 4 rows
 *   Mobile:       1 column  x 8 rows
 * All preview frames are locked to the exact same height (h-[132px]) so rows never drift unevenly.
 */
const FEATURE_CARDS = [
  {
    title: "Instant QR Check",
    desc: "Scan a QR code or upload a .proof.json file to verify locally on your device.",
    action: "Open verifier",
    href: "/verify",
    icon: "camera",
    previews: ["PSP1:… · Ready offline"],
  },
  {
    title: "Tamper Detection",
    desc: "Compare salted fingerprints to catch even a single edited digit immediately.",
    action: "Compare hashes",
    icon: "lock",
    previews: ["a80b…9d91 (logged)", "a80b… ≠ d91c… (edited)"],
  },
  {
    title: "Registered Keys",
    desc: "Check every signature against the office's enrolled key history at that index.",
    action: "Inspect key",
    icon: "shield",
    previews: ["Key · rev-k1", "active_at_log_index"],
  },
  {
    title: "Transparency Log",
    desc: "Follow a compact Merkle proof path from any leaf to the signed snapshot root.",
    action: "Next leaf",
    icon: "layers",
    previews: [""],
  },
  {
    title: "Linked History",
    desc: "Corrections append new linked entries while preserving every earlier version.",
    action: "Next version",
    icon: "refresh",
    previews: ["v1 · Issued", "v2 · Linked update"],
  },
  {
    title: "Independent Monitor",
    desc: "Separate watchdog and witness services spot conflicting log snapshots fast.",
    action: "Compare views",
    icon: "eye",
    previews: ["Observer A · #18", "Observer B · Fork!"],
  },
  {
    title: "Offline Verifier",
    desc: "Works without internet after one visit using the cached key bundle and code.",
    action: "Open /verify",
    href: "/verify",
    icon: "wifi",
    previews: ["Cached /trust.json"],
  },
  {
    title: "Privacy First",
    desc: "Public entries hold salted hashes only — never names or raw documents.",
    action: "Toggle view",
    icon: "file",
    previews: ["Public: hash + time", "Private: stays local"],
  },
] as const;

function BentoIcon({ name }: { name: string }) {
  if (name === "camera") return <CameraIcon size={18} />;
  if (name === "lock") return <LockIcon size={18} />;
  if (name === "layers") return <LayersIcon size={18} />;
  if (name === "refresh") return <RefreshIcon size={18} />;
  if (name === "eye") return <EyeIcon size={18} />;
  if (name === "wifi") return <WifiOffIcon size={18} />;
  if (name === "file") return <FileTextIcon size={18} />;
  return <ShieldCheckIcon size={18} />;
}

export function InteractiveFeaturesGrid() {
  const [counts, setCounts] = useState<number[]>(() => FEATURE_CARDS.map(() => 0));

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 [perspective:1200px]">
      {FEATURE_CARDS.map((feat, idx) => {
        const count = counts[idx];
        const previewText = feat.previews[count % feat.previews.length];
        return (
          <article
            key={feat.title}
            className="group h-full rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-5 flex flex-col [transform-style:preserve-3d] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_4px_0_var(--line),0_14px_26px_-18px_rgba(11,22,40,0.3)] hover:border-[#3b82f6] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_9px_0_-2px_var(--soft),0_22px_36px_-18px_rgba(37,99,235,0.32)] motion-safe:transition-[transform,box-shadow,border-color] motion-safe:duration-300 motion-safe:ease-out motion-safe:hover:[transform:rotateX(3deg)_translateY(-5px)_translateZ(10px)]"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--accent-border)] bg-[var(--wash)] text-[var(--brand)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-0.5">
              <BentoIcon name={feat.icon} />
            </span>

            <h3 className="mt-4 text-[17px] font-bold tracking-tight text-[var(--ink)]">
              {feat.title}
            </h3>
            <p className="mt-1.5 mb-4 text-sm leading-6 text-[var(--muted)] flex-1">
              {feat.desc}
            </p>

            {/* Fixed identical height across every card so all rows line up pixel-perfectly */}
            <div
              aria-live="polite"
              className="ps-dots h-[132px] shrink-0 grid place-items-center rounded-xl border border-[var(--line)] bg-[var(--page)] px-3 py-2 text-center overflow-hidden"
            >
              {feat.icon === "layers" ? (
                <div className="w-full max-w-[166px]">
                  <MiniMerkleSvg leaf={count % 4} />
                </div>
              ) : (
                <span className="inline-flex max-w-full items-center gap-2 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-2 font-mono text-xs text-[var(--brand)] shadow-[0_2px_0_var(--soft)]">
                  <BentoIcon name={feat.icon} />
                  <span className="truncate">{previewText}</span>
                </span>
              )}
            </div>

            {"href" in feat && feat.href ? (
              <Link
                href={feat.href}
                className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 self-start text-sm font-semibold text-[var(--brand)] hover:underline"
              >
                {feat.action} →
              </Link>
            ) : (
              <button
                type="button"
                onClick={() =>
                  setCounts((prev) => prev.map((v, i) => (i === idx ? v + 1 : v)))
                }
                className="mt-4 inline-flex min-h-[36px] items-center gap-1.5 self-start text-sm font-semibold text-[var(--brand)] hover:underline cursor-pointer"
              >
                {feat.action} →
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
