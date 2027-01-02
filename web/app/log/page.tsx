"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { BackendUnavailableBanner } from "@/components/BackendUnavailableBanner";
import { useLanguage } from "@/components/LanguageProvider";
import { CloseIcon } from "@/components/ui/Icons";
import { LOG_EXPLORER_I18N } from "@/lib/i18nCommon";
import {
  SAMPLE_REGISTER_ENTRIES,
  getLogHead,
  loadEntryInclusionProof,
  loadRegisterExplorerData,
  type LogHead,
  type RegisterEntry,
} from "@/src/api/client";
import { HashText, ProofList, RegisterButton, Stamp, StatusTag } from "@/src/components";

const PAGE_SIZE = 5;

export default function LogExplorerPage() {
  const { lang } = useLanguage();
  const c = LOG_EXPLORER_I18N[lang];
  const [head, setHead] = useState<LogHead | null>(null);
  const [entries, setEntries] = useState<RegisterEntry[]>(SAMPLE_REGISTER_ENTRIES);
  const [backendChecked, setBackendChecked] = useState(false);
  const [query, setQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState<"all" | "revenue" | "land" | "rti">("all");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<RegisterEntry | null>(null);
  const [drawerProof, setDrawerProof] = useState<string[]>([]);
  const [loadingProof, setLoadingProof] = useState(false);

  useEffect(() => {
    void getLogHead().then((sampleHead) => {
      setHead((prev) => prev ?? sampleHead);
    });
    void loadRegisterExplorerData().then(({ head: nextHead, entries: nextEntries }) => {
      setHead(nextHead);
      setEntries(nextEntries);
      setBackendChecked(true);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  async function openEntryDrawer(entry: RegisterEntry) {
    setSelected(entry);
    if (entry.proof.length > 0) {
      setDrawerProof(entry.proof);
      return;
    }
    setLoadingProof(true);
    try {
      const p = await loadEntryInclusionProof(
        entry.index,
        head?.size ?? SAMPLE_REGISTER_ENTRIES.length,
        head?.source ?? "sample",
      );
      setDrawerProof(p);
    } finally {
      setLoadingProof(false);
    }
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      const matchesDept =
        deptFilter === "all" ||
        e.office.toLowerCase().includes(deptFilter) ||
        e.title.toLowerCase().includes(deptFilter);
      if (!matchesDept) return false;
      if (!q) return true;
      return (
        e.numberLabel.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.office.toLowerCase().includes(q) ||
        e.hash.toLowerCase().includes(q)
      );
    });
  }, [entries, query, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-8">
      {/* Page header */}
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div className="space-y-2">
          <p className="text-sm font-semibold text-[var(--accent-ink)] border-l-2 border-[var(--accent)] pl-3">
            {c.eyebrow}
          </p>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[var(--ink)]">
            {c.title}
          </h1>
          <p className="text-base text-[var(--text-secondary)] prose-measure">
            {c.lead}
          </p>
        </div>
        <RegisterButton href="/verify" variant="primary">
          {c.verifyCta}
        </RegisterButton>
      </header>

      {/* Backend-down honesty banner once probe completes */}
      {backendChecked && head?.source !== "live" ? <BackendUnavailableBanner /> : null}

      {/* Current Log Head card */}
      <section
        aria-label={c.logHeadAria}
        className="rounded-2xl border border-[var(--line)] shadow-[var(--shadow-card)] bg-[var(--panel)] p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-3">
          <div>
            <h2 className="font-serif-heading text-xl font-bold text-[var(--ink)]">
              {c.logHeadTitle}
            </h2>
            <p className="text-xs sm:text-[13px] mt-1">
              {head?.source === "live" ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--safe-border)] bg-[var(--safe)] px-2.5 py-1 font-semibold text-[var(--good)]">
                  {c.connectedLive}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--saffron-border)] bg-[var(--saffron-soft)] px-2.5 py-1 font-semibold text-[var(--saffron)] leading-snug">
                  {c.sampleSnapshot}
                </span>
              )}
            </p>
          </div>
          <Stamp label={c.stampLogged} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {c.registerSize}
            </p>
            <p className="font-serif-heading text-2xl sm:text-3xl font-bold text-[var(--ink)] mt-1">
              {head ? `${head.size} ${c.entriesWord}` : `18 ${c.entriesWord}`}
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {c.rootHash}
            </p>
            <div className="mt-1.5">
              <HashText
                value={
                  head?.rootHash ??
                  "9de329c91aa474ce7f92b83fa413ea9bdb767c535edb4fba5aca883329deedeb"
                }
                prefixChars={10}
                suffixChars={8}
              />
            </div>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              {c.lastUpdated}
            </p>
            <p className="font-mono text-sm text-[var(--ink)] mt-2">
              {head?.lastUpdated ?? "2026-12-21T10:15:00Z"}
            </p>
          </div>
        </div>
      </section>

      {/* Filter + Paginated Table */}
      <section aria-labelledby="entries-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="entries-heading" className="text-2xl font-bold text-[var(--ink)] mr-2">
              {head?.source === "live"
                ? `${c.loggedEntriesPrefix} (${filtered.length})`
                : `Showing ${filtered.length} of ${head?.size ?? 18} sample entries`}
            </h2>
            <div role="group" aria-label={c.filterDeptAria} className="inline-flex flex-wrap gap-1.5">
              {(
                [
                  ["all", c.depts.all],
                  ["revenue", c.depts.revenue],
                  ["land", c.depts.land],
                  ["rti", c.depts.rti],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={deptFilter === id}
                  onClick={() => {
                    setDeptFilter(id);
                    setPage(1);
                  }}
                  className={`min-h-[36px] px-3.5 rounded-lg border text-xs font-semibold cursor-pointer transition-all duration-150 active:scale-[0.97] ${
                    deptFilter === id
                      ? "border-[var(--brand-cta)] bg-[var(--brand-cta)] text-white shadow-sm"
                      : "border-[var(--line)] bg-[var(--panel)] text-[var(--muted)] hover:bg-[var(--soft)] hover:text-[var(--ink)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="w-full sm:w-72">
            <label htmlFor="log-filter-input" className="sr-only">
              {c.searchLabel}
            </label>
            <input
              id="log-filter-input"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder={c.searchPlaceholder}
              className="w-full min-h-[44px] rounded-xl border border-[var(--line-strong)] bg-[var(--bg-input)] px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]"
            />
          </div>
        </div>

        {/* Desktop table (>= 820px) */}
        <div className="hidden min-[820px]:block rounded-2xl border border-[var(--line)] bg-[var(--panel)] overflow-x-auto shadow-[var(--shadow-card)]">
          <table className="w-full text-left border-collapse text-sm">
            <caption className="sr-only">{c.tableCaption}</caption>
            <thead className="bg-[var(--subtle)] border-b border-[var(--line)] text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
              <tr>
                <th scope="col" className="px-4 py-3">{c.cols.number}</th>
                <th scope="col" className="px-4 py-3">{c.cols.title}</th>
                <th scope="col" className="px-4 py-3">{c.cols.office}</th>
                <th scope="col" className="px-4 py-3">{c.cols.timestamp}</th>
                <th scope="col" className="px-4 py-3">{c.cols.hash}</th>
                <th scope="col" className="px-4 py-3">{c.cols.status}</th>
                <th scope="col" className="px-4 py-3">{c.cols.proof}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {pageRows.map((entry) => (
                <tr
                  key={entry.index}
                  onClick={() => void openEntryDrawer(entry)}
                  className="hover:bg-[var(--subtle)] cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3.5 font-mono font-bold text-[var(--accent-ink)]">
                    {entry.numberLabel}
                  </td>
                  <td className="px-4 py-3.5 font-serif-heading font-bold text-base text-[var(--ink)]">
                    {entry.title}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-secondary)]">{entry.office}</td>
                  <td className="px-4 py-3.5 font-mono text-xs text-[var(--muted)]">
                    {entry.timestamp}
                  </td>
                  <td className="px-4 py-3.5">
                    <HashText value={entry.hash} prefixChars={7} suffixChars={5} />
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusTag status={entry.status} />
                  </td>
                  <td className="px-4 py-3.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void openEntryDrawer(entry);
                      }}
                      className="min-h-[34px] px-2.5 py-1 rounded-[2px] border border-[var(--line-strong)] bg-[var(--card)] hover:bg-[var(--hover)] text-xs font-semibold text-[var(--ink)] cursor-pointer"
                    >
                      {c.inspect}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile stacked cards (< 820px) */}
        <div className="min-[820px]:hidden space-y-3">
          {pageRows.map((entry) => (
            <article
              key={entry.index}
              onClick={() => void openEntryDrawer(entry)}
              className="rounded-[2px] border border-[var(--line)] ps-accent-left bg-[var(--card)] p-4 space-y-2.5 cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-[var(--accent-ink)]">
                  {entry.numberLabel}
                </span>
                <StatusTag status={entry.status} />
              </div>
              <p className="font-serif-heading text-lg font-bold text-[var(--ink)]">{entry.title}</p>
              <p className="text-xs text-[var(--muted)]">
                {entry.office} · {entry.timestamp}
              </p>
              <div className="pt-1 flex items-center justify-between gap-2">
                <HashText value={entry.hash} prefixChars={8} suffixChars={6} />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void openEntryDrawer(entry);
                  }}
                  className="min-h-[36px] px-2.5 py-1 rounded-[2px] border border-[var(--line-strong)] bg-[var(--subtle)] text-xs font-semibold text-[var(--ink)] cursor-pointer"
                >
                  {c.inspectProofArrow}
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Pagination controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-sm">
          <p className="text-[var(--muted)]">
            {c.pageWord} <strong>{safePage}</strong> {c.ofWord} <strong>{totalPages}</strong> ({filtered.length}{" "}
            {lang === "en" && filtered.length === 1 ? "entry" : c.entriesWord})
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="min-h-[44px] px-4 py-2 rounded-[2px] border border-[var(--line-strong)] bg-[var(--card)] hover:bg-[var(--subtle)] text-[var(--ink)] font-semibold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              {c.previous}
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="min-h-[44px] px-4 py-2 rounded-[2px] border border-[var(--line-strong)] bg-[var(--card)] hover:bg-[var(--subtle)] text-[var(--ink)] font-semibold disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              {c.next}
            </button>
          </div>
        </div>
      </section>

      {/* Inclusion proof detail drawer (portaled to body so sticky z-40 header never overlaps it) */}
      {selected && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex justify-end bg-black/60"
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelected(null);
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={`${c.drawerAriaPrefix} ${selected.numberLabel}`}
                className="w-full max-w-lg h-full overflow-y-auto border-l-4 border-l-[var(--accent)] bg-[var(--card)] p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[var(--accent-ink)]">
                        {selected.numberLabel}
                      </span>
                      <StatusTag status={selected.status} />
                    </div>
                    <h2 className="font-serif-heading text-2xl font-bold text-[var(--ink)]">
                      {selected.title}
                    </h2>
                    <p className="text-sm text-[var(--muted)]">
                      {selected.office} · {selected.timestamp}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    aria-label={c.closeDrawerAria}
                    className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-[2px] border border-[var(--line)] bg-[var(--subtle)] text-[var(--ink)] cursor-pointer"
                  >
                    <CloseIcon size={18} />
                  </button>
                </div>

                <p className="text-sm text-[var(--text-secondary)] leading-[1.6]">
                  {c.drawerDescriptionBefore}
                  <strong>{selected.numberLabel}</strong>
                  {c.drawerDescriptionMid}
                  <strong>#{head?.size ?? 18}</strong>
                  {c.drawerDescriptionAfter}
                </p>

                {loadingProof ? (
                  <p className="text-sm font-mono text-[var(--muted)]">{c.loadingProof}</p>
                ) : (
                  <ProofList
                    leafHash={selected.hash}
                    proof={drawerProof}
                    rootHash={
                      head?.rootHash ??
                      "9de329c91aa474ce7f92b83fa413ea9bdb767c535edb4fba5aca883329deedeb"
                    }
                  />
                )}

                <div className="pt-2 flex flex-wrap gap-3">
                  <RegisterButton href="/verify" variant="primary">
                    {c.openFullVerifier}
                  </RegisterButton>
                  <RegisterButton variant="ghost" onClick={() => setSelected(null)}>
                    {c.closeDrawer}
                  </RegisterButton>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
