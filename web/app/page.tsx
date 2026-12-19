"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { EntriesChart, type DeptCountDatum } from "@/components/EntriesChart";
import { Accordion, Container, Reveal } from "@/components/landing";
import { useLanguage } from "@/components/LanguageProvider";
import {
  BridgeHeroIllustration,
  Button,
  Callout,
  Card,
  CardSkeleton,
  EmptyState,
  EyeIcon,
  InfoPopover,
  LayersIcon,
  LockIcon,
  PenToolIcon,
  RefreshIcon,
  ResponsiveTable,
  ShieldCheckIcon,
  StatusPill,
  WifiOffIcon,
} from "@/components/ui";
import { fetchWithRetry } from "@/lib/fetchRetry";
import { HOME_I18N, LANDING_I18N } from "@/lib/i18n";
import { verifyCheckpoint } from "@/lib/verify";

interface OverviewEntry {
  index: number;
  leaf_hash_prefix: string;
  commitment_prefix: string;
  dept: string;
  kind: string;
  version: number;
  ref: string;
  claimed_date: string;
  log_time: string;
}

interface OverviewData {
  checkpoint: { log: string; size: number; root: string; time: string; sig: string };
  entries: OverviewEntry[];
  keys: { log_pub: string };
  monitor_stats: { open_counts_by_kind?: Record<string, number> } | null;
}

function kindLabel(kind: string): string {
  switch (kind) {
    case "issue":
      return "Issued";
    case "correct":
      return "Corrected";
    case "revoke":
      return "Revoked";
    case "key_enroll":
      return "Key enrolled";
    case "key_revoke":
      return "Key revoked";
    default:
      return kind;
  }
}

export default function ExplorerPage() {
  const { lang } = useLanguage();
  const t = HOME_I18N[lang];
  const landing = LANDING_I18N[lang];
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cpSigValid, setCpSigValid] = useState<boolean | null>(null);

  const loadOverview = useCallback(() => {
    setError(null);
    setLoading(true);
    fetchWithRetry("/api/log/overview")
      .then(async (r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return (await r.json()) as OverviewData;
      })
      .then((d) => {
        setData(d);
        if (d.keys?.log_pub && d.checkpoint) {
          const pubBytes = new Uint8Array(
            d.keys.log_pub.match(/.{2}/g)?.map((b) => parseInt(b, 16)) || [],
          );
          setCpSigValid(verifyCheckpoint(d.checkpoint as unknown as Record<string, unknown>, pubBytes));
        }
      })
      .catch(() => setError(t.demoStackDownBody))
      .finally(() => setLoading(false));
  }, [t.demoStackDownBody]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    const target = document.getElementById(id);
    if (!target) return;
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    target.focus({ preventScroll: true });
  }, []);

  const deptCounts: DeptCountDatum[] = ["revenue", "land", "rti"].map((dept) => ({
    dept,
    count: (data?.entries || []).filter((e) => e.dept === dept).length,
  }));

  const openAlerts = Object.values(data?.monitor_stats?.open_counts_by_kind || {}).reduce(
    (sum, n) => sum + n,
    0,
  );

  const recentEntries = (data?.entries || []).slice().reverse().slice(0, 20);
  const stepIcons = [PenToolIcon, LayersIcon, EyeIcon, ShieldCheckIcon];

  return (
    <Container className="py-8 sm:py-10 space-y-10">
      {/* Citizen Hero */}
      <section
        aria-label={t.heroHeadline}
        className="rounded-[12px] border border-[#D5DCE6] bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9] p-6 sm:p-8 lg:p-10 shadow-[var(--shadow-card)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h1 className="font-serif-heading text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#131A2E] leading-tight">
              {t.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-[#334155] leading-relaxed max-w-2xl">
              {t.heroSubtitle}
            </p>
            {t.draftNote ? <p className="text-xs text-[#475569]">{t.draftNote}</p> : null}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/verify"
                className="min-h-[48px] px-6 py-3 rounded-[8px] bg-[var(--green-text)] hover:bg-[#145E27] text-white text-base font-semibold inline-flex items-center gap-2 transition-colors duration-150"
              >
                <ShieldCheckIcon size={20} />
                <span>{t.verifyCta}</span>
              </Link>
              <a
                href="#how-it-works"
                className="min-h-[48px] px-5 py-3 rounded-[8px] bg-white border border-[#94A3B8] hover:bg-[#F1F5F9] text-[#131A2E] text-base font-semibold inline-flex items-center gap-2 transition-colors duration-150"
              >
                <span>{t.howItWorksCta}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <BridgeHeroIllustration />
          </div>
        </div>
      </section>

      {/* Three plain trust facts */}
      <section aria-label="Key facts" className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-[12px] border border-[#D5DCE6] bg-white px-5 py-4 flex items-center gap-3 shadow-[var(--shadow-card)]">
          <ShieldCheckIcon size={22} className="text-[var(--green-text)]" />
          <span className="text-sm sm:text-base font-semibold text-[#131A2E]">{t.trustFacts[0]}</span>
        </div>
        <div className="rounded-[12px] border border-[#D5DCE6] bg-white px-5 py-4 flex items-center gap-3 shadow-[var(--shadow-card)]">
          <LockIcon size={22} className="text-[#131A2E]" />
          <span className="text-sm sm:text-base font-semibold text-[#131A2E]">{t.trustFacts[1]}</span>
        </div>
        <div className="rounded-[12px] border border-[#D5DCE6] bg-white px-5 py-4 flex items-center gap-3 shadow-[var(--shadow-card)]">
          <WifiOffIcon size={22} className="text-[var(--amber-text)]" />
          <span className="text-sm sm:text-base font-semibold text-[#131A2E]">{t.trustFacts[2]}</span>
        </div>
      </section>

      {/* How it works: 4 steps (Sign, Log, Watch, Verify) */}
      <section id="how-it-works" className="space-y-4 scroll-mt-24">
        <div className="space-y-1">
          <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#131A2E]">
            {t.howItWorksTitle}
          </h2>
          <p className="text-base text-[#334155]">{t.howItWorksSubtitle}</p>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {t.steps.map((step, idx) => {
            const StepIcon = stepIcons[idx] || ShieldCheckIcon;
            return (
              <li
                key={step.title}
                className="rounded-[12px] border border-[#D5DCE6] bg-white p-5 space-y-2.5 shadow-[var(--shadow-card)]"
              >
                <div className="w-10 h-10 rounded-[10px] bg-[#EEF1F7] text-[#131A2E] flex items-center justify-center">
                  <StepIcon size={20} />
                </div>
                <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">{step.title}</h3>
                <p className="text-sm text-[#334155] leading-relaxed">{step.body}</p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Below the fold: FAQ anchor section */}
      <Reveal>
        <section id="faq" tabIndex={-1} className="space-y-4 scroll-mt-24 pt-2 border-t border-[#E2E8F0] focus:outline-none">
          <div className="space-y-1">
            <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#131A2E]">
              {landing.faq.title}
            </h2>
            <p className="text-base text-[#334155]">{landing.faq.lead}</p>
          </div>
          <Accordion items={landing.faq.items} />
        </section>
      </Reveal>

      {/* Below the fold: Live Public Log Summary */}
      <section aria-label={t.liveSummaryTitle} className="space-y-6 pt-2 border-t border-[#E2E8F0]">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif-heading text-2xl sm:text-3xl font-bold text-[#131A2E]">
            {t.liveSummaryTitle}
          </h2>
          <p className="text-sm text-[#475569]">{t.recentEntriesNote}</p>
        </div>

        {error ? (
          <Callout tone="info" title={t.demoStackDownTitle}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>{t.demoStackDownBody}</span>
              <Button variant="secondary" onClick={loadOverview}>
                <RefreshIcon size={16} />
                <span>{t.retryLabel}</span>
              </Button>
            </div>
          </Callout>
        ) : null}

        {loading && !data ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
            <CardSkeleton lines={1} />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <p className="text-sm font-semibold text-[#475569]">{t.entriesLoggedLabel}</p>
              <p className="text-3xl font-bold text-[#131A2E] mt-1">
                {data ? data.checkpoint.size : "—"}
              </p>
              <p className="text-xs text-[#475569] mt-1">Append-only total</p>
            </Card>

            <Card>
              <p className="text-sm font-semibold text-[#475569] inline-flex items-center">
                {t.latestSnapshotLabel}
                <InfoPopover
                  term="Log snapshot"
                  explanation="A signed summary of every record logged so far. Changing any earlier record would change this snapshot."
                  technicalTerm="Signed Tree Head / checkpoint"
                />
              </p>
              <p className="text-sm font-mono text-[#131A2E] mt-2 break-all">
                {data ? `${data.checkpoint.root.slice(0, 18)}…` : "—"}
              </p>
              <p className="text-xs text-[#475569] mt-1">{data?.checkpoint.time || "—"}</p>
            </Card>

            <Card>
              <p className="text-sm font-semibold text-[#475569]">{t.snapshotSigLabel}</p>
              <div className="mt-2">
                {cpSigValid === true ? (
                  <StatusPill tone="success">Verified locally</StatusPill>
                ) : cpSigValid === false ? (
                  <StatusPill tone="danger">Signature invalid</StatusPill>
                ) : (
                  <StatusPill tone="neutral">Waiting</StatusPill>
                )}
              </div>
              <p className="text-xs text-[#475569] mt-2">Checked in your browser</p>
            </Card>

            <Card>
              <p className="text-sm font-semibold text-[#475569]">{t.openAlertsLabel}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-3xl font-bold text-[#131A2E]">{data ? openAlerts : "—"}</span>
                {data ? (
                  <StatusPill tone={openAlerts > 0 ? "danger" : "success"}>
                    {openAlerts > 0 ? "Needs attention" : "All clear"}
                  </StatusPill>
                ) : null}
              </div>
              <p className="text-xs text-[#475569] mt-1">
                <Link href="/monitor" className="underline text-[#131A2E]">
                  Open auditor dashboard
                </Link>
              </p>
            </Card>
          </div>
        )}

        <Card as="section" className="space-y-3">
          <h3 className="font-serif-heading text-xl font-bold text-[#131A2E]">
            {t.activityTitle}
          </h3>
          <EntriesChart data={deptCounts} />
        </Card>

        <section className="space-y-3">
          <h3 className="font-serif-heading text-xl font-bold text-[#131A2E]">
            {t.recentEntriesTitle}
          </h3>

          {loading && !data ? (
            <CardSkeleton lines={4} />
          ) : recentEntries.length === 0 ? (
            <EmptyState
              title="No entries in the log yet"
              description="Issue a synthetic record from the Departments page to see it appear here."
              action={
                <Link
                  href="/department"
                  className="min-h-[44px] px-4 py-2 rounded-[8px] bg-[#131A2E] text-white text-sm font-semibold inline-flex items-center"
                >
                  Go to Departments
                </Link>
              }
            />
          ) : (
            <ResponsiveTable
              caption="Recent privacy-safe transparency log entries"
              rows={recentEntries}
              rowKey={(e) => String(e.index)}
              columns={[
                {
                  key: "index",
                  header: "Position",
                  render: (e) => <code className="font-mono font-semibold">#{e.index}</code>,
                },
                {
                  key: "dept",
                  header: "Department",
                  render: (e) => <span className="font-semibold uppercase">{e.dept}</span>,
                },
                {
                  key: "kind",
                  header: "Event",
                  render: (e) => (
                    <StatusPill
                      tone={
                        e.kind === "revoke" || e.kind === "key_revoke"
                          ? "danger"
                          : e.kind === "correct"
                            ? "warning"
                            : "info"
                      }
                    >
                      {kindLabel(e.kind)}
                    </StatusPill>
                  ),
                },
                {
                  key: "version",
                  header: "Version",
                  render: (e) => <span>v{e.version}</span>,
                },
                {
                  key: "fp",
                  header: "Record fingerprint",
                  render: (e) => <code className="font-mono text-xs">{e.commitment_prefix}…</code>,
                },
                {
                  key: "time",
                  header: "Logged at (UTC)",
                  render: (e) => <span className="text-xs text-[#475569]">{e.log_time}</span>,
                },
              ]}
            />
          )}
        </section>
      </section>
    </Container>
  );
}
