"use client";

import React, { useId, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { CheckIcon, CopyIcon } from "@/components/ui/Icons";
import { LOG_EXPLORER_I18N } from "@/lib/i18nCommon";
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
  const pathname = usePathname();
  const { lang } = useLanguage();
  const f = LOG_EXPLORER_I18N[lang].verifyForm;
  const st = LOG_EXPLORER_I18N[lang].statusTags;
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
            {f.labelBase}
            {enableDrop ? f.labelDropSuffix : ""}
          </label>
          <p className="text-sm text-[var(--muted)]">
            {f.helper}
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id={inputId}
              type="text"
              value={hashInput}
              onChange={(e) => setHashInput(e.target.value)}
              placeholder={f.placeholder}
              className="flex-1 min-h-[46px] rounded-[2px] border border-[var(--line-strong)] bg-[var(--bg-input)] px-3.5 py-2 font-mono text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
            />
            <RegisterButton type="submit" variant="primary" disabled={checking}>
              {checking ? f.checking : f.submit}
            </RegisterButton>
          </div>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
          <span className="font-semibold">{f.tryExample}</span>
          <button
            type="button"
            onClick={() => {
              setHashInput(sampleVerifiedHash);
              void runCheck(sampleVerifiedHash);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] font-mono cursor-pointer"
          >
            {f.sampleLogged}
          </button>
          <button
            type="button"
            onClick={() => {
              setHashInput(sampleMissingHash);
              void runCheck(sampleMissingHash);
            }}
            className="min-h-[34px] px-2.5 py-1 rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] font-mono cursor-pointer"
          >
            {f.sampleMissing}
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
                    <StatusTag status="verified" label={f.verifiedInLog} />
                    <span className="font-mono text-sm font-bold text-[var(--ink)]">
                      {f.entryPrefix} {outcome.entry.numberLabel}
                    </span>
                  </div>
                  <h3 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
                    {outcome.entry.title}
                  </h3>
                  <p className="text-sm text-[var(--muted)]">
                    {outcome.entry.office} · {f.addedPrefix} {outcome.entry.timestamp}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void handleCopyProof()}
                  className="min-h-[44px] px-3.5 py-2 rounded-[2px] border border-[var(--line-strong)] bg-[var(--subtle)] hover:bg-[var(--hover)] text-[var(--ink)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  {proofCopied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                  <span>{proofCopied ? f.copiedProof : f.copyProof}</span>
                </button>
              </div>

              <p className="text-sm sm:text-base text-[var(--ink)]">
                <strong>
                  {f.matchPrefix} #{outcome.logHead.size}.
                </strong>{" "}
                {f.matchBody}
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
                <StatusTag status="not-found" label={st.notFound} />
                {outcome.normalizedHash ? (
                  <HashText value={outcome.normalizedHash} />
                ) : null}
              </div>
              <h3 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
                {f.notFoundTitle}
              </h3>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.6] prose-measure">
                <strong>{f.notFoundWhatMeans}</strong> {f.notFoundBodyBefore}
                {pathname === "/verify" ? (
                  <strong className="text-[var(--ink)]">{f.notFoundLinkText}</strong>
                ) : (
                  <Link href="/verify" className="font-semibold underline text-[var(--ink)]">
                    {f.notFoundLinkText}
                  </Link>
                )}
                {f.notFoundBodyAfter}
              </p>
            </div>
          )
        ) : null}
      </div>
    </div>
  );
}
