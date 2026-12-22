import React from "react";
import { HashText } from "./HashText";

export interface ProofListProps {
  leafHash: string;
  proof: string[];
  rootHash: string;
}

/**
 * Displays a record's hash, its ordered Merkle inclusion proof sibling hashes,
 * and the resulting public log head root hash in plain language.
 */
export function ProofList({ leafHash, proof, rootHash }: ProofListProps) {
  return (
    <div className="space-y-3 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
          1. Record hash (starting leaf)
        </span>
        <HashText value={leafHash} prefixChars={10} suffixChars={8} />
      </div>

      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
          2. Inclusion proof path ({proof.length} sibling hash{proof.length === 1 ? "" : "es"})
        </p>
        <p className="text-xs text-[var(--muted)]">
          Combining your record hash step by step with these sibling hashes reproduces the public log head.
        </p>
        {proof.length === 0 ? (
          <p className="text-xs text-[var(--ink)] font-mono">Single-entry tree (no sibling hashes needed).</p>
        ) : (
          <ol className="space-y-1.5">
            {proof.map((nodeHash, idx) => (
              <li
                key={`${nodeHash}-${idx}`}
                className="flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[var(--line)] bg-[var(--card)] px-3 py-1.5 text-xs"
              >
                <span className="font-mono font-semibold text-[var(--muted)]">
                  Step {idx + 1} sibling
                </span>
                <HashText value={nodeHash} prefixChars={10} suffixChars={8} />
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[var(--line)]">
        <span className="text-xs font-bold uppercase tracking-wider text-[var(--verified)]">
          3. Resulting public log head root
        </span>
        <HashText value={rootHash} prefixChars={10} suffixChars={8} />
      </div>
    </div>
  );
}
