"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { CheckIcon, CopyIcon } from "@/components/ui/Icons";
import {
  SAMPLE_REGISTER_ENTRIES,
  verifyHash,
  type HashVerifyOutcome,
} from "../api/client";
import { RegisterButton } from "./Button";
import { HashText } from "./HashText";
import { ProofList } from "./ProofList";
import { StatusTag } from "./StatusTag";

export interface VerifyFormProps {
  /** Allow dropping a text/JSON hash file onto the input box (used on /verify). */
  enableDrop?: boolean;
  /** Allow querying live `/api/log/overview` if hash is not in the sample register. */
  allowLiveFallback?: boolean;
  /** Optional externally controlled initial hash. */
  initialHash?: string;
}

export function VerifyForm({
  enableDrop = false,
  allowLiveFallback = false,
  initialHash = "",
}: VerifyFormProps) {
  const inputId = useId();
  const [hashInput, setHashInput] = useState(initialHash);
  const [outcome, setOutcome] = useState<HashVerifyOutcome | null>(null);
  const [checking, setChecking] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [proofCopied, setProofCopied] = useState(false);

  async function runCheck(targetHash: string) {
    setChecking(true);
    setProofCopied(false);
    try {
      const res = await verifyHash(targetHash, { allowLiveFallback });
      setOutcome(res);
    } finally {
      setChecking(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void runCheck(hashInput);
  }

  async function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    if (!enableDrop) return;
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const raw = (await file.text()).trim();
    // Extract hex hash if JSON proof or plain text hash file was dropped
    const match = raw.match(/\b[0-9a-fA-F]{64}\b/);
    const extracted = match ? match[0].toLowerCase() : raw.slice(0, 128);
    setHashInput(extracted);
    void runCheck(extracted);
  }

  async function handleCopyProof() {
    if (!outcome?.found || !outcome.entry) return;
    const payload = JSON.stringify(
      {
        register: outcome.logHead.logId,
        entry_number: outcome.entry.numberLabel,
        title: outcome.entry.title,
        timestamp: outcome.entry.timestamp,
        record_hash: outcome.entry.hash,
        inclusion_proof: outcome.entry.proof,
        log_head_size: outcome.logHead.size,
        log_head_root: outcome.logHead.rootHash,
      },
      null,
      2,
    );
    try {
      await navigator.clipboard.writeText(payload);
      setProofCopied(true);
      setTimeout(() => setProofCopied(false), 2000);
    } catch {
      setProofCopied(false);
    }
  }

  const sampleVerifiedHash = SAMPLE_REGISTER_ENTRIES[0].hash;
  const sampleMissingHash =
    "00000000deadbeef91aa474ce7f92b83fa413ea9bdb767c535edb4fba5aca883";

  return (
    <div className="space-y-4">
      <div
        onDragOver={
          enableDrop
            ? (e) => {
                e.preventDefault();
                setDragging(true);
              }
            : undefined
        }
        onDragLeave={enableDrop ? () => setDragging(false) : undefined}
        onDrop={enableDrop ? (e) => void handleDrop(e) : undefined}
        className={`rounded-[2px] border bg-[var(--card)] p-5 sm:p-6 space-y-4 ${
          dragging ? "border-2 border-[var(--accent)] bg-[var(--subtle)]" : "border-[var(--line)]"
        }`}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <label
            htmlFor={inputId}
            className="block font-serif-heading text-lg font-bold text-[var(--ink)]"
          >
            Enter a 64-character record hash{enableDrop ? " (or drop a hash file here)" : ""}
          </label>
          <p className="text-sm text-[var(--muted)]">
            A hash is a fixed-length digital fingerprint of a record — it lets you check the public log without exposing private names or numbers.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id={inputId}
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder="e.g. a80bf5a9f19c949bd2d0f47f7b3cae3a9285b08dec5426297f8915c7cb959d91"
              className="flex-1 min-h-[46px] rounded-[2px] border border-[var(--line-strong)] bg-[var(--bg-input)] px-3.5 py-2 font-mono text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
            />
            <RegisterButton type="submit" variant="primary" disabled={checking}>
              {checking ? "Checking log…" : "Verify hash"}
            </RegisterButton>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <span className="font-semibold">Try an example:</span>
          <button
            type="button"
            onClick={() => {
              setHashInput(sampleVerifiedHash);
              void runCheck(sampleVerifiedHash);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] font-mono cursor-pointer"
          >
            Sample logged hash (#0017)
          </button>
          <button
            type="button"
            onClick={() => {
              setHashInput(sampleMissingHash);
              void runCheck(sampleMissingHash);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] font-mono cursor-pointer"
          >
            Unlogged hash (not found)
          </button>
        </div>
      </div>

      <div role="status" aria-live="polite">
        {outcome ? (
          outcome.found && outcome.entry ? (
            <div className="ps-animate-in rounded-[2px] border border-[var(--verified-border)] border-l-4 border-l-[var(--verified)] bg-[var(--card)] p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <StatusTag status="verified" label="Verified in log" />
                    <span className="font-mono text-sm font-bold text-[var(--ink)]">
                      Entry {outcome.entry.numberLabel}
                    </span>
                  </div>
                  <h3 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
                    {outcome.entry.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)]">
                    {outcome.entry.office} · Added {outcome.entry.timestamp}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyProof()}
                  className="min-h-[44px] px-3.5 py-2 rounded-[2px] border border-[var(--line-strong)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {proofCopied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                  <span>{proofCopied ? "Copied proof" : "Copy proof"}</span>
                </button>
              </div>

              <p className="text-sm sm:text-base text-[var(--ink)]">
                <strong>Inclusion proof matches log head #{outcome.logHead.size}.</strong> This hash was recorded in the append-only register and has remained unchanged since that snapshot. (This confirms log history, not whether the underlying statement is factually true.)
              </p>

              <ProofList
                leafHash={outcome.entry.hash}
                proof={outcome.entry.proof}
                rootHash={outcome.logHead.rootHash}
              />
            </div>
          ) : (
            <div className="ps-animate-in rounded-[2px] border border-[var(--status-warning-border)] ps-accent-left bg-[var(--card)] p-5 sm:p-6 space-y-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <StatusTag status="not-found" label="Not found" />
                {outcome.normalizedHash ? (
                  <HashText value={outcome.normalizedHash} />
                ) : null}
              </div>
              <h3 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
                This hash is not in the current register snapshot
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.6] prose-measure">
                <strong>What &ldquo;not found&rdquo; means:</strong> either the document was modified after issuance (changing even one character changes its hash), the issuing office has not published it to this log head yet, or the hash was mistyped. If you have a full <code className="font-mono">.proof.json</code> file or QR code, check it in the{" "}
                <Link href="/verify" className="font-semibold underline text-[var(--ink)]">
                  full offline proof verifier
                </Link>
                .
              </p>
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
