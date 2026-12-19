"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { EntriesChart, type DeptCountDatum } from "@/components/EntriesChart";
import {
  Accordion,
  CardGrid,
  HeroSection,
  Reveal,
  Section,
  SectionHeading,
  SystemArchitectureDiagram,
  TeamSection,
} from "@/components/landing";
import { useLanguage } from "@/components/LanguageProvider";
import {
  AlertTriangleIcon,
  Button,
  Callout,
  Card,
  CardSkeleton,
  CheckCircleIcon,
  EmptyState,
  EyeIcon,
  FileTextIcon,
  InfoPopover,
  LayersIcon,
  LockIcon,
  PenToolIcon,
  RefreshIcon,
  ResponsiveTable,
  ShieldCheckIcon,
  StatusPill,
  WifiOffIcon,
  XCircleIcon,
} from "@/components/ui";
import { HOME_I18N, LANDING_I18N, type HomeTranslations } from "@/lib/i18n";
import {
  DEMO_VIDEO_URL,
  SITE_LINKS,
  STACK_CHIPS,
  STANDARDS_LINKS,
  VERIFIED_FIGURES,
} from "@/lib/site";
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

const ATTACK_ICONS = [
  FileTextIcon,
  XCircleIcon,
  RefreshIcon,
  LayersIcon,
  LockIcon,
  AlertTriangleIcon,
];

const FEATURE_ICONS = [
  LockIcon,
  LayersIcon,
  EyeIcon,
  CheckCircleIcon,
  RefreshIcon,
  PenToolIcon,
  WifiOffIcon,
  FileTextIcon,
  AlertTriangleIcon,
];

function LiveLogSection({ t }: { t: HomeTranslations }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hasRequested, setHasRequested] = useState(false);
  const [cpSigValid, setCpSigValid] = useState<boolean | null>(null);

  const loadOverview = useCallback(() => {
    setHasRequested(true);
    setFailed(false);
    setLoading(true);
    fetch("/api/log/overview")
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
          setCpSigValid(
            verifyCheckpoint(d.checkpoint as unknown as Record<string, unknown>, pubBytes),
          );
        }
      })
      .catch(() => {
        setFailed(true);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof window === "undefined") return;
    if (typeof IntersectionObserver === "undefined") {
      loadOverview();
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          loadOverview();
        }
      },
      { rootMargin: "240px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadOverview]);

  const deptCounts: DeptCountDatum[] = ["revenue", "land", "rti"].map((dept) => ({
    dept,
    count: (data?.entries || []).filter((e) => e.dept === dept).length,
  }));

  const openAlerts = Object.values(data?.monitor_stats?.open_counts_by_kind || {}).reduce(
    (sum, n) => sum + n,
    0,
  );

  const recentEntries = (data?.entries || []).slice().reverse().slice(0, 20);

  return (
    <Section id="live-log" variant="pale" ariaLabelledby="live-log-heading">
      <div ref={containerRef} className="space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            id="live-log-heading"
            eyebrow={t.liveSummaryEyebrow}
            title={t.liveSummaryTitle}
            lead={t.liveSummarySubtitle}
          />
          <p className="text-sm text-[#475569]">{t.recentEntriesNote}</p>
        </div>

        {failed && !data ? (
          <EmptyState
            title={t.demoStackDownTitle}
            description={t.demoStackDownBody}
            action={
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/verify"
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--green-text)] hover:bg-[#145E27] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150"
                >
                  <ShieldCheckIcon size={18} />
                  <span>{t.verifyCta}</span>
                </Link>
                <Button variant="secondary" onClick={loadOverview}>
                  <RefreshIcon size={16} />
                  <span>{t.retryLabel}</span>
                </Button>
              </div>
            }
          />
        ) : (
          <>
            {failed ? (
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

            {(loading || !hasRequested) && !data ? (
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
                    <span className="text-3xl font-bold text-[#131A2E]">
                      {data ? openAlerts : "—"}
                    </span>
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

            <div className="space-y-3">
              <h3 className="font-serif-heading text-xl font-bold text-[#131A2E]">
                {t.recentEntriesTitle}
              </h3>

              {(loading || !hasRequested) && !data ? (
                <CardSkeleton lines={4} />
              ) : recentEntries.length === 0 ? (
                <EmptyState
                  title="No entries in the log yet"
                  description="Issue a synthetic record from the Departments page to see it appear here."
                  action={
                    <Link
                      href="/department"
                      className="min-h-[44px] px-4 py-2 rounded-full bg-[#131A2E] text-white text-sm font-semibold inline-flex items-center"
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
            </div>
          </>
        )}
      </div>
    </Section>
  );
}

export default function LandingPage() {
  const { lang } = useLanguage();
  const t = HOME_I18N[lang];
  const landing = LANDING_I18N[lang];
  const stepIcons = [PenToolIcon, LayersIcon, EyeIcon, ShieldCheckIcon];

  useEffect(() => {
    if (typeof window === "undefined" || !window.location.hash) return;
    const id = window.location.hash.slice(1);
    const scrollToHash = () => {
      const target = document.getElementById(id);
      if (!target) return;
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      target.focus({ preventScroll: true });
    };
    const raf = window.requestAnimationFrame(scrollToHash);
    const timer = window.setTimeout(scrollToHash, 80);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div>
      {/* Section 2: Hero (navy band) */}
      <HeroSection copy={t} demoVideoUrl={DEMO_VIDEO_URL} />

      {/* Section 3: Trust strip (white band) */}
      <Section id="trust-strip" variant="white" compact ariaLabel="Key verification facts">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-[12px] border border-[#D5DCE6] bg-white px-5 py-4 flex items-center gap-3.5 shadow-[var(--shadow-card)]">
            <span className="w-10 h-10 rounded-full bg-[#ECFDF3] text-[var(--green-text)] flex items-center justify-center shrink-0">
              <ShieldCheckIcon size={20} />
            </span>
            <span className="text-base font-semibold text-[#131A2E]">{t.trustFacts[0]}</span>
          </div>
          <div className="rounded-[12px] border border-[#D5DCE6] bg-white px-5 py-4 flex items-center gap-3.5 shadow-[var(--shadow-card)]">
            <span className="w-10 h-10 rounded-full bg-[#EEF1F7] text-[#131A2E] flex items-center justify-center shrink-0">
              <LockIcon size={20} />
            </span>
            <span className="text-base font-semibold text-[#131A2E]">{t.trustFacts[1]}</span>
          </div>
          <div className="rounded-[12px] border border-[#D5DCE6] bg-white px-5 py-4 flex items-center gap-3.5 shadow-[var(--shadow-card)]">
            <span className="w-10 h-10 rounded-full bg-[#FFFBEB] text-[var(--amber-text)] flex items-center justify-center shrink-0">
              <WifiOffIcon size={20} />
            </span>
            <span className="text-base font-semibold text-[#131A2E]">{t.trustFacts[2]}</span>
          </div>
        </div>
      </Section>

      {/* Section 4: The problem (pale band) */}
      <Section id="problem" variant="pale" ariaLabelledby="problem-heading">
        <Reveal className="space-y-10">
          <SectionHeading
            id="problem-heading"
            eyebrow={landing.problem.eyebrow}
            title={landing.problem.title}
            lead={landing.problem.lead}
          />

          {/* Six insider attack cards */}
          <CardGrid columns={3}>
            {landing.problem.attacks.map((atk, idx) => {
              const Icon = ATTACK_ICONS[idx] || AlertTriangleIcon;
              return (
                <div
                  key={atk.title}
                  className="rounded-[12px] border border-[#D5DCE6] bg-white p-5 sm:p-6 space-y-3 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-[10px] bg-[#EEF1F7] text-[#131A2E] flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </span>
                    <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                      {atk.title}
                    </h3>
                  </div>
                  <p className="text-base text-[#334155] leading-[1.55]">{atk.body}</p>
                </div>
              );
            })}
          </CardGrid>

          {/* Sourced SNS / ThePrint RTI backlog context */}
          <div className="rounded-[12px] border border-[#D5DCE6] border-l-4 border-l-[#C9A227] bg-white p-5 sm:p-6 space-y-3 shadow-[var(--shadow-card)]">
            <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-[#131A2E]">
              {landing.problem.rtiCalloutTitle}
            </h3>
            <p className="text-base text-[#334155] leading-[1.55] prose-measure">
              {landing.problem.rtiCalloutPrefix}{" "}
              <strong className="font-semibold text-[#131A2E]">
                {VERIFIED_FIGURES.rtiBacklog2025.displayValue}
              </strong>
              , {landing.problem.rtiCalloutConnector}{" "}
              <strong className="font-semibold text-[#131A2E]">
                {VERIFIED_FIGURES.rtiBacklog2026.displayValue}
              </strong>
              . {landing.problem.rtiCalloutSuffix}
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
              <a
                href={SITE_LINKS.snsRti2025Pdf}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--green-text)] underline underline-offset-4"
              >
                {landing.problem.rtiSourceSnsLabel}
              </a>
              <a
                href={SITE_LINKS.thePrintRti2026}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--green-text)] underline underline-offset-4"
              >
                {landing.problem.rtiSourcePrintLabel}
              </a>
              <span className="text-[#475569] font-mono text-xs">
                ({VERIFIED_FIGURES.rtiBacklog2025.sourceFile})
              </span>
            </div>
          </div>

          {/* Why today's approaches fall short */}
          <div className="space-y-4">
            <h3 className="font-serif-heading text-xl sm:text-2xl font-bold text-[#131A2E]">
              {landing.problem.shortfallsTitle}
            </h3>
            <CardGrid columns={3}>
              {landing.problem.shortfalls.map((sf) => (
                <div
                  key={sf.title}
                  className="rounded-[12px] border border-[#D5DCE6] bg-white p-5 sm:p-6 space-y-2.5 shadow-[var(--shadow-card)]"
                >
                  <h4 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                    {sf.title}
                  </h4>
                  <p className="text-base text-[#334155] leading-[1.55]">{sf.body}</p>
                </div>
              ))}
            </CardGrid>
          </div>
        </Reveal>
      </Section>

      {/* Section 5: How it works + Full-system inline-SVG diagram (white band) */}
      <Section id="how-it-works" variant="white" ariaLabelledby="how-it-works-heading">
        <Reveal className="space-y-10">
          <SectionHeading
            id="how-it-works-heading"
            eyebrow={t.howItWorksCta}
            title={t.howItWorksTitle}
            lead={t.howItWorksSubtitle}
          />

          {/* 4-step flow: horizontal on desktop, vertical stack on mobile */}
          <ol className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
            {t.steps.map((step, idx) => {
              const StepIcon = stepIcons[idx] || ShieldCheckIcon;
              return (
                <li
                  key={step.title}
                  className="relative rounded-[12px] border border-[#D5DCE6] bg-[#F7F9FB] p-5 sm:p-6 space-y-3 shadow-[var(--shadow-card)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-[10px] bg-white border border-[#D5DCE6] text-[#131A2E] flex items-center justify-center">
                      <StepIcon size={20} />
                    </div>
                    {idx < t.steps.length - 1 ? (
                      <span
                        aria-hidden="true"
                        className="hidden lg:inline-block text-sm font-bold text-[var(--green-text)]"
                      >
                        →
                      </span>
                    ) : null}
                  </div>
                  <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                    {step.title}
                  </h3>
                  <p className="text-base text-[#334155] leading-[1.55]">{step.body}</p>
                </li>
              );
            })}
          </ol>

          {/* Full-system inline SVG diagram */}
          <SystemArchitectureDiagram diagram={landing.diagram} />
        </Reveal>
      </Section>

      {/* Section 6: Meet the parts (pale band) */}
      <Section id="parts" variant="pale" ariaLabelledby="parts-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="parts-heading"
            eyebrow={landing.parts.eyebrow}
            title={landing.parts.title}
            lead={landing.parts.lead}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {landing.parts.items.map((part) => (
              <div
                key={part.name}
                className="rounded-[12px] border border-[#D5DCE6] bg-white p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-[var(--shadow-card)]"
              >
                <div className="space-y-3">
                  <h3 className="font-serif-heading text-lg sm:text-xl font-bold text-[#131A2E]">
                    {part.name}
                  </h3>
                  <p className="text-base text-[#334155] leading-[1.55]">
                    <strong className="font-semibold text-[var(--green-text)]">
                      {landing.parts.jobLabel}
                    </strong>{" "}
                    {part.job}
                  </p>
                </div>
                <p className="pt-3 border-t border-[#E2E8F0] text-sm sm:text-base text-[#334155] leading-[1.55]">
                  <strong className="font-semibold text-[var(--amber-text)]">
                    {landing.parts.limitLabel}
                  </strong>{" "}
                  {part.limit}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      {/* Section 7: Features grid (white band, 9 cards) */}
      <Section id="features" variant="white" ariaLabelledby="features-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="features-heading"
            eyebrow={landing.features.eyebrow}
            title={landing.features.title}
            lead={landing.features.lead}
          />

          <CardGrid columns={3}>
            {landing.features.items.map((feat, idx) => {
              const Icon = FEATURE_ICONS[idx % FEATURE_ICONS.length] || ShieldCheckIcon;
              return (
                <div
                  key={feat.title}
                  className="rounded-[12px] border border-[#D5DCE6] bg-[#F7F9FB] p-5 sm:p-6 space-y-2.5 shadow-[var(--shadow-card)]"
                >
                  <div className="w-9 h-9 rounded-[10px] bg-white border border-[#D5DCE6] text-[var(--green-text)] flex items-center justify-center">
                    <Icon size={18} />
                  </div>
                  <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                    {feat.title}
                  </h3>
                  <p className="text-base text-[#334155] leading-[1.55]">{feat.body}</p>
                </div>
              );
            })}
          </CardGrid>
        </Reveal>
      </Section>

      {/* Section 8: See it work (pale band) */}
      <Section id="see-it-work" variant="pale" ariaLabelledby="see-it-work-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="see-it-work-heading"
            eyebrow={landing.seeItWork.eyebrow}
            title={landing.seeItWork.title}
            lead={landing.seeItWork.lead}
          />

          <CardGrid columns={3}>
            {landing.seeItWork.cards.map((card) => (
              <div
                key={card.href}
                className="rounded-[12px] border border-[#D5DCE6] bg-white p-6 flex flex-col justify-between gap-5 shadow-[var(--shadow-card)]"
              >
                <div className="space-y-3">
                  {card.badge ? (
                    <StatusPill tone="warning">{card.badge}</StatusPill>
                  ) : null}
                  <h3 className="font-serif-heading text-xl font-bold text-[#131A2E]">
                    {card.title}
                  </h3>
                  <p className="text-base text-[#334155] leading-[1.55]">{card.body}</p>
                </div>

                <div>
                  <Link
                    href={card.href}
                    className={`min-h-[44px] px-5 py-2.5 rounded-full text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150 ${
                      card.href === "/verify"
                        ? "bg-[var(--green-text)] hover:bg-[#145E27] text-white"
                        : "bg-[#131A2E] hover:bg-[#1D2744] text-white"
                    }`}
                  >
                    <span>{card.cta}</span>
                  </Link>
                </div>
              </div>
            ))}
          </CardGrid>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#334155]">
            <span className="font-semibold text-[#131A2E]">{landing.seeItWork.secondaryLabel}</span>
            <Link
              href="/monitor"
              className="font-semibold text-[var(--green-text)] underline underline-offset-4"
            >
              {landing.seeItWork.monitorLink}
            </Link>
            <Link
              href="/tree"
              className="font-semibold text-[var(--green-text)] underline underline-offset-4"
            >
              {landing.seeItWork.treeLink}
            </Link>
          </div>
        </Reveal>
      </Section>

      {/* Section 9: What a valid check does and does not tell you (white band) */}
      <Section id="what-it-means" variant="white" ariaLabelledby="what-it-means-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="what-it-means-heading"
            eyebrow={landing.whatItMeans.eyebrow}
            title={landing.whatItMeans.title}
            lead={landing.whatItMeans.lead}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[12px] border border-[#86EFAC] bg-[#ECFDF3] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <CheckCircleIcon size={22} className="text-[#14532D]" />
                <h3 className="font-serif-heading text-xl font-bold text-[#14532D]">
                  {landing.whatItMeans.doesTitle}
                </h3>
              </div>
              <ul className="space-y-3 text-base text-[#131A2E] leading-[1.55] list-disc pl-5">
                {landing.whatItMeans.doesItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[12px] border border-[#FCD34D] bg-[#FFFBEB] p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <AlertTriangleIcon size={22} className="text-[#78350F]" />
                <h3 className="font-serif-heading text-xl font-bold text-[#78350F]">
                  {landing.whatItMeans.doesNotTitle}
                </h3>
              </div>
              <ul className="space-y-3 text-base text-[#131A2E] leading-[1.55] list-disc pl-5">
                {landing.whatItMeans.doesNotItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Section 10: Security model in brief (navy band) */}
      <Section id="security" variant="navy" ariaLabelledby="security-heading" merklePattern>
        <Reveal className="space-y-8">
          <SectionHeading
            id="security-heading"
            eyebrow={landing.security.eyebrow}
            title={landing.security.title}
            lead={landing.security.lead}
            onNavy
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-[12px] border border-white/20 bg-white/5 p-6 space-y-2.5">
              <h3 className="font-serif-heading text-xl font-bold text-white">
                {landing.security.attackerTitle}
              </h3>
              <p className="text-base text-[#E5E9F0] leading-[1.55]">
                {landing.security.attackerBody}
              </p>
            </div>

            <div className="rounded-[12px] border border-white/20 bg-white/5 p-6 space-y-2.5">
              <h3 className="font-serif-heading text-xl font-bold text-white">
                {landing.security.catchesTitle}
              </h3>
              <p className="text-base text-[#E5E9F0] leading-[1.55]">
                {landing.security.catchesBody}
              </p>
            </div>

            <div className="rounded-[12px] border border-white/20 bg-white/5 p-6 space-y-3">
              <h3 className="font-serif-heading text-xl font-bold text-white">
                {landing.security.cannotTitle}
              </h3>
              <ul className="space-y-2 text-base text-[#E5E9F0] leading-[1.55] list-disc pl-5">
                {landing.security.cannotItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-[12px] border border-white/20 bg-white/5 p-6 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <h3 className="font-serif-heading text-xl font-bold text-white">
                  {landing.security.assumptionsTitle}
                </h3>
                <p className="text-base text-[#E5E9F0] leading-[1.55]">
                  {landing.security.assumptionsBody}
                </p>
              </div>
              <div>
                <a
                  href={SITE_LINKS.threatModel}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center text-sm sm:text-base font-semibold text-white underline underline-offset-4 hover:text-[#E5E9F0]"
                >
                  {landing.security.threatModelLinkLabel}
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Section 11: Results (white band) */}
      <Section id="results" variant="white" ariaLabelledby="results-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="results-heading"
            eyebrow={landing.results.eyebrow}
            title={landing.results.title}
            lead={landing.results.lead}
          />

          <ResponsiveTable
            caption={landing.results.title}
            rows={landing.results.rows}
            rowKey={(row) => row.figureKey}
            columns={[
              {
                key: "metric",
                header: landing.results.colMetric,
                render: (row) => (
                  <span className="font-medium text-[#131A2E]">{row.metric}</span>
                ),
              },
              {
                key: "measured",
                header: landing.results.colMeasured,
                render: (row) => {
                  const fig = VERIFIED_FIGURES[row.figureKey];
                  return (
                    <div className="space-y-1">
                      <p className="font-semibold text-[#131A2E]">{fig.displayValue}</p>
                      <p className="text-xs font-mono text-[#475569]">
                        {landing.results.sourcePrefix} {fig.sourceFile}
                      </p>
                    </div>
                  );
                },
              },
              {
                key: "caveat",
                header: landing.results.colCaveat,
                render: (row) => (
                  <span className="text-sm text-[#334155]">{row.caveat}</span>
                ),
              },
            ]}
          />
        </Reveal>
      </Section>

      {/* Section 12: Tech and standards (pale band) */}
      <Section id="standards" variant="pale" ariaLabelledby="standards-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="standards-heading"
            eyebrow={landing.standards.eyebrow}
            title={landing.standards.title}
            lead={landing.standards.lead}
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 rounded-[12px] border border-[#D5DCE6] bg-white p-6 space-y-4 shadow-[var(--shadow-card)]">
              <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                {landing.standards.stackLabel}
              </h3>
              <ul className="flex flex-wrap gap-2">
                {STACK_CHIPS.map((chip) => (
                  <li
                    key={chip}
                    className="px-3 py-1.5 rounded-full border border-[#D5DCE6] bg-[#F7F9FB] text-sm font-semibold text-[#131A2E]"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
              <p className="pt-2 border-t border-[#E2E8F0] text-sm font-semibold text-[var(--green-text)]">
                {landing.standards.noBlockchainLine}
              </p>
            </div>

            <div className="lg:col-span-7 rounded-[12px] border border-[#D5DCE6] bg-white p-6 space-y-4 shadow-[var(--shadow-card)]">
              <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                {landing.standards.standardsLabel}
              </h3>
              <ul className="divide-y divide-[#E2E8F0]">
                {STANDARDS_LINKS.map((std) => (
                  <li key={std.code} className="py-2.5 first:pt-0 last:pb-0">
                    <a
                      href={std.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-wrap items-baseline justify-between gap-2 group"
                    >
                      <span className="font-semibold text-[var(--green-text)] underline underline-offset-4">
                        {std.code}
                      </span>
                      <span className="text-sm text-[#334155]">{std.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* Section 13: Roadmap (white band) */}
      <Section id="roadmap" variant="white" ariaLabelledby="roadmap-heading">
        <Reveal className="space-y-8">
          <SectionHeading
            id="roadmap-heading"
            eyebrow={landing.roadmap.eyebrow}
            title={landing.roadmap.title}
            lead={landing.roadmap.lead}
          />

          <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {landing.roadmap.phases.map((item) => (
              <li
                key={item.phase}
                className="rounded-[12px] border border-[#D5DCE6] bg-[#F7F9FB] p-5 space-y-2.5 shadow-[var(--shadow-card)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
                    {item.phase}
                  </span>
                  <StatusPill tone={item.status.includes("unverified") || item.status.includes("असत्यापित") || item.status.includes("अतपासलेले") || item.status.includes("draft") || item.status.includes("मसौदा") || item.status.includes("मसुदा") ? "warning" : "success"}>
                    {item.status}
                  </StatusPill>
                </div>
                <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
                  {item.title}
                </h3>
                <p className="text-sm sm:text-base text-[#334155] leading-[1.55]">{item.detail}</p>
              </li>
            ))}
          </ol>

          <div className="rounded-[12px] border border-[#D5DCE6] bg-[#F7F9FB] p-5 sm:p-6 space-y-3">
            <h3 className="font-serif-heading text-lg font-bold text-[#131A2E]">
              {landing.roadmap.futureTitle}
            </h3>
            <ul className="space-y-2 text-base text-[#334155] leading-[1.55] list-disc pl-5">
              {landing.roadmap.futureItems.map((ext) => (
                <li key={ext}>{ext}</li>
              ))}
            </ul>
          </div>
        </Reveal>
      </Section>

      {/* Section 14: FAQ (pale band) */}
      <Section id="faq" variant="pale" ariaLabelledby="faq-heading">
        <Reveal className="space-y-6">
          <SectionHeading
            id="faq-heading"
            eyebrow={landing.faq.eyebrow}
            title={landing.faq.title}
            lead={landing.faq.lead}
          />
          <Accordion items={landing.faq.items} />
        </Reveal>
      </Section>

      {/* Section 15: Team and event (white band) */}
      <TeamSection team={landing.team} />

      {/* Section 16: Live log (pale band; last section above navy footer) */}
      <LiveLogSection t={t} />
    </div>
  );
}
