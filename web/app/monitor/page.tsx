"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BACKEND_UNAVAILABLE_TOOLTIP,
  BackendUnavailableBanner,
} from "@/components/BackendUnavailableBanner";
import { useLanguage } from "@/components/LanguageProvider";
import {
  Button,
  Callout,
  Card,
  CardSkeleton,
  Disclosure,
  EmptyState,
  EyeIcon,
  Modal,
  RefreshIcon,
  StatusPill,
  useToast,
} from "@/components/ui";
import { fetchWithRetry } from "@/lib/fetchRetry";
import { MONITOR_I18N } from "@/lib/i18nWorkspaces";

interface AlertItem {
  id: number;
  kind: string;
  severity: string;
  dept: string | null;
  ref: string | null;
  log_index: number | null;
  checkpoint_size: number | null;
  status: string;
  first_seen: string;
  last_seen: string;
  details: {
    observed?: string;
    expected_vs_observed?: Record<string, unknown>;
    failed_check?: string;
    relevant_checkpoint?: Record<string, unknown> | null;
    previous_trusted_checkpoint?: Record<string, unknown> | null;
    recommended_next_step?: string;
  };
}

interface CheckpointItem {
  id: number;
  size: number;
  root: string;
  time: string;
  trusted: boolean;
  observed_at: string;
}

interface MonitorStatus {
  entries_mirrored?: number;
  open_alerts?: number;
  witness_status?: Record<string, string>;
  last_poll?: { finished_at?: string; ok?: boolean } | null;
}

function severityTone(sev: string): "danger" | "warning" | "info" {
  const s = sev.toLowerCase();
  if (s === "critical" || s === "high") return "danger";
  if (s === "medium") return "warning";
  return "info";
}

function witnessTone(status: string): "success" | "warning" | "neutral" {
  if (status === "ok") return "success";
  if (status === "lagging") return "warning";
  return "neutral";
}

export default function MonitorPage() {
  const { lang } = useLanguage();
  const c = MONITOR_I18N[lang];
  const { pushToast } = useToast();
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [checkpoints, setCheckpoints] = useState<CheckpointItem[]>([]);
  const [statusData, setStatusData] = useState<MonitorStatus | null>(null);
  const [selected, setSelected] = useState<AlertItem | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "acknowledged">("all");
  const [kindFilter, setKindFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);
  const [ackBusy, setAckBusy] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<"conn" | "poll" | null>(null);
  const backendDown = errorKind === "conn";
  const [announcement, setAnnouncement] = useState("");

  const seenAlertIdsRef = useRef<Set<number>>(new Set());
  const initializedRef = useRef(false);
  const cRef = useRef(c);
  cRef.current = c;

  const refresh = useCallback(async (withRetry = false) => {
    try {
      const fetcher = withRetry
        ? (url: string) => fetchWithRetry(url)
        : (url: string) => fetch(url);
      const [aResp, cResp, stResp] = await Promise.all([
        fetcher("/api/monitor/alerts?limit=100"),
        fetcher("/api/monitor/checkpoints"),
        fetcher("/api/monitor/status"),
      ]);
      if (!aResp.ok || !cResp.ok || !stResp.ok) {
        throw new Error("Monitor unavailable");
      }
      const nextAlerts = (((await aResp.json()) as { alerts: AlertItem[] }).alerts || []);
      setAlerts(nextAlerts);
      if (!initializedRef.current) {
        nextAlerts.forEach((a) => seenAlertIdsRef.current.add(a.id));
        initializedRef.current = true;
      } else {
        const newlyAdded = nextAlerts.filter(
          (a) => a.status === "open" && !seenAlertIdsRef.current.has(a.id),
        );
        if (newlyAdded.length > 0) {
          newlyAdded.forEach((a) => seenAlertIdsRef.current.add(a.id));
          const copy = cRef.current;
          setAnnouncement(
            newlyAdded.length === 1
              ? copy.announceOne(copy.plainAlertTitles[newlyAdded[0].kind] || newlyAdded[0].kind)
              : copy.announceMany(newlyAdded.length),
          );
        }
      }
      setCheckpoints((((await cResp.json()) as { checkpoints: CheckpointItem[] }).checkpoints || []));
      setStatusData((await stResp.json()) as MonitorStatus);
      setLastUpdated(new Date().toLocaleTimeString());
      setErrorKind(null);
    } catch {
      setErrorKind("conn");
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-refresh every 3s while connected; pause on error, open modal, or hidden tab to avoid 502 floods
  useEffect(() => {
    void refresh(false);
  }, [refresh]);

  useEffect(() => {
    if (errorKind !== null) return;
    const id = setInterval(() => {
      if (selected !== null) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      void refresh(false);
    }, 3000);
    return () => clearInterval(id);
  }, [refresh, selected, errorKind]);

  async function runPollNow() {
    setPolling(true);
    try {
      const r = await fetch("/api/monitor/poll", { method: "POST" });
      if (!r.ok) throw new Error("Poll failed");
      await refresh();
      pushToast({ tone: "info", title: c.toastPollDone });
    } catch {
      setErrorKind("poll");
      pushToast({ tone: "error", title: c.toastPollFail });
    } finally {
      setPolling(false);
    }
  }

  async function ackAlert(alert: AlertItem) {
    setAckBusy(true);
    try {
      const r = await fetch(`/api/monitor/alerts/${alert.id}/ack`, { method: "POST" });
      if (!r.ok) throw new Error("Ack failed");
      setSelected(null);
      await refresh();
      pushToast({
        tone: "success",
        title: c.toastAckTitle(alert.id),
        description: c.toastAckDesc,
      });
    } catch {
      pushToast({ tone: "error", title: c.toastAckFail });
    } finally {
      setAckBusy(false);
    }
  }

  const openAlerts = useMemo(() => alerts.filter((a) => a.status === "open"), [alerts]);
  const highOpen = openAlerts.filter((a) =>
    ["critical", "high"].includes(a.severity.toLowerCase()),
  ).length;
  const otherOpen = openAlerts.length - highOpen;

  const uniqueKinds = useMemo(
    () => Array.from(new Set(alerts.map((a) => a.kind))).sort(),
    [alerts],
  );

  const filteredAlerts = useMemo(
    () =>
      alerts.filter((a) => {
        if (statusFilter !== "all" && a.status !== statusFilter) return false;
        if (kindFilter !== "all" && a.kind !== kindFilter) return false;
        return true;
      }),
    [alerts, statusFilter, kindFilter],
  );

  const witnessEntries = Object.entries(statusData?.witness_status || {});
  const errorText = errorKind === "conn" ? c.connErr : errorKind === "poll" ? c.pollErr : null;

  return (
    <div className="space-y-6 ps-animate-in">
      {/* Polite live region for newly raised alerts */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <EyeIcon size={14} />
            <span>{c.badge}</span>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            {c.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-[1.6]">
            {c.subtitle}
            {lastUpdated ? (
              <span className="text-sm text-[var(--text-muted)]">
                {" "}
                · {c.lastUpdatedPrefix} {lastUpdated}
                {selected ? c.pausedNote : c.refreshNote}
              </span>
            ) : null}
          </p>
        </div>
        <Button
          variant="primary"
          size="lg"
          disabled={backendDown}
          title={backendDown ? BACKEND_UNAVAILABLE_TOOLTIP : undefined}
          loading={polling}
          loadingText={c.pollingBtn}
          onClick={() => void runPollNow()}
        >
          <RefreshIcon size={18} />
          <span>{c.runPollBtn}</span>
        </Button>
      </div>

      {backendDown ? <BackendUnavailableBanner /> : null}
      {errorText && !backendDown ? (
        <Callout tone="warning" title={c.connIssueTitle}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{errorText}</span>
            <Button variant="secondary" onClick={() => void refresh(false)}>
              {lang === "hi" ? "पुनः प्रयास करें" : lang === "mr" ? "पुन्हा प्रयत्न करा" : "Retry connection"}
            </Button>
          </div>
        </Callout>
      ) : null}

      {/* Compact civic status board header */}
      <Card as="section" aria-label={c.boardAria} padding="none" className="p-4 sm:p-6 bg-[var(--bg-band)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
          <div className="pt-1 sm:pt-0">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">{c.openAlertsLabel}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {errorKind && statusData === null ? (
                <>
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    —
                  </span>
                  <StatusPill tone="warning">{c.monitorOffline}</StatusPill>
                </>
              ) : (
                <>
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    {openAlerts.length}
                  </span>
                  <StatusPill tone={openAlerts.length > 0 ? "danger" : "success"}>
                    {openAlerts.length > 0 ? `${highOpen} ${c.highLabel} · ${otherOpen} ${c.otherLabel}` : c.noOpenAlerts}
                  </StatusPill>
                </>
              )}
            </div>
          </div>

          <div className="pt-3 sm:pt-0 lg:pl-5">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">{c.entriesMirrored}</p>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
              {statusData?.entries_mirrored ?? "—"}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">{c.independentCopy}</p>
          </div>

          <div className="pt-3 sm:pt-0 lg:pl-5">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">{c.lastAuditPoll}</p>
            <p className="text-sm font-mono text-[var(--text-primary)] mt-1.5 break-all">
              {statusData?.last_poll?.finished_at || "—"}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {statusData?.last_poll?.ok === true
                ? c.pollOk
                : statusData?.last_poll?.ok === false
                  ? c.pollErrors
                  : c.pollWaiting}
            </p>
          </div>

          <div className="pt-3 sm:pt-0 lg:pl-5">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">{c.independentWitnesses}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {witnessEntries.length === 0 ? (
                <StatusPill tone="neutral">{errorKind && statusData === null ? c.monitorOffline : c.notConfigured}</StatusPill>
              ) : (
                witnessEntries.map(([wid, wstatus]) => (
                  <StatusPill key={wid} tone={witnessTone(wstatus)}>
                    {wid}: {wstatus}
                  </StatusPill>
                ))
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">{c.lagNote}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Alerts list */}
        <Card as="section" className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">
              {c.auditAlertsTitle(filteredAlerts.length)}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="alert-status-filter" className="sr-only">
                {c.filterStatusAria}
              </label>
              <select
                id="alert-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "open" | "acknowledged")}
                className="min-h-[44px] rounded-[10px] border border-[var(--border-strong)] pl-3 pr-8 py-1.5 text-sm bg-[var(--bg-input)] text-[var(--text-primary)]"
              >
                <option value="all">{c.statusFilters.all}</option>
                <option value="open">{c.statusFilters.open}</option>
                <option value="acknowledged">{c.statusFilters.acknowledged}</option>
              </select>

              <label htmlFor="alert-kind-filter" className="sr-only">
                {c.filterKindAria}
              </label>
              <select
                id="alert-kind-filter"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
                className="min-h-[44px] rounded-[10px] border border-[var(--border-strong)] pl-3 pr-8 py-1.5 text-sm bg-[var(--bg-input)] text-[var(--text-primary)]"
              >
                <option value="all">{c.allAlertTypes}</option>
                {uniqueKinds.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <CardSkeleton lines={3} />
          ) : errorKind && statusData === null && alerts.length === 0 ? (
            <EmptyState
              title={c.unavailableTitle}
              description={c.unavailableDesc}
            />
          ) : filteredAlerts.length === 0 ? (
            <EmptyState
              title={c.noAlertsTitle}
              description={c.noAlertsDesc}
            />
          ) : (
            <ul className="space-y-3">
              {filteredAlerts.map((a) => (
                <li
                  key={a.id}
                  className="rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-band)] p-4 flex flex-wrap items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusPill tone={a.status === "open" ? severityTone(a.severity) : "neutral"}>
                        {a.status === "open" ? `${a.severity.toUpperCase()} · ${c.openWord}` : c.acknowledgedWord}
                      </StatusPill>
                      <code className="text-xs font-mono text-[var(--text-muted)]">{a.kind}</code>
                      <span className="text-xs text-[var(--text-muted)]">
                        {a.dept ? `${a.dept} / ` : ""}
                        {a.ref || (a.log_index !== null ? `${c.positionPrefix}${a.log_index}` : "log")}
                      </span>
                    </div>
                    <p className="font-semibold text-base text-[var(--text-primary)]">
                      {c.plainAlertTitles[a.kind] || a.kind}
                    </p>
                    {a.details.observed ? (
                      <p className="text-sm text-[var(--text-secondary)]">{a.details.observed}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setSelected(a)}>
                      {c.inspect}
                    </Button>
                    {a.status === "open" ? (
                      <Button
                        variant="primary"
                        disabled={backendDown}
                        title={backendDown ? BACKEND_UNAVAILABLE_TOOLTIP : undefined}
                        loading={ackBusy}
                        onClick={() => void ackAlert(a)}
                      >
                        {c.acknowledge}
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Snapshot timeline */}
        <Card as="section" className="space-y-3">
          <div className="pb-2 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">
              {c.timelineTitle}
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            {c.timelineDesc}
          </p>
          {checkpoints.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">{c.noSnapshots}</p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {checkpoints.slice(0, 12).map((cp) => (
                <li key={cp.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">
                      {c.snapshotPrefix}{cp.size}
                    </span>
                    <StatusPill tone={cp.trusted ? "success" : "danger"}>
                      {cp.trusted ? c.trusted : c.untrusted}
                    </StatusPill>
                  </div>
                  <p className="font-mono text-xs text-[var(--text-muted)] break-all">
                    {cp.root.slice(0, 20)}…
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">{cp.time}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Alert detail drawer/modal */}
      <Modal
        open={Boolean(selected)}
        title={selected ? c.plainAlertTitles[selected.kind] || selected.kind : ""}
        onClose={() => setSelected(null)}
        footer={
          selected ? (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                {c.modalClose}
              </Button>
              {selected.status === "open" ? (
                <Button
                  variant="primary"
                  disabled={backendDown}
                  title={backendDown ? BACKEND_UNAVAILABLE_TOOLTIP : undefined}
                  loading={ackBusy}
                  onClick={() => void ackAlert(selected)}
                >
                  {c.modalAck}
                </Button>
              ) : null}
            </>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill tone={selected.status === "open" ? severityTone(selected.severity) : "neutral"}>
                {selected.status === "open"
                  ? `${selected.severity.toUpperCase()} · ${c.openWord}`
                  : c.acknowledgedWord}
              </StatusPill>
              <code className="text-xs font-mono bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] px-2 py-1 rounded-[6px]">
                {c.modalAlertPrefix}{selected.id} · {selected.kind}
              </code>
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {c.whatHappened}
              </h3>
              <p className="text-base text-[var(--text-primary)]">
                {selected.details.observed || c.noSummary}
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--text-muted)]">
                {c.whatNext}
              </h3>
              <p className="text-base text-[var(--text-primary)]">
                {selected.details.recommended_next_step || c.defaultNext}
              </p>
            </div>

            <Disclosure label={c.showTech} hideLabel={c.hideTech}>
              <p className="text-xs text-[var(--text-muted)]">
                {c.failedCheck}{" "}
                <code className="font-mono text-[var(--text-primary)]">{selected.details.failed_check || "—"}</code>
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                {c.firstSeen} {selected.first_seen} · {c.lastSeen} {selected.last_seen}
              </p>
              <pre className="bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-[10px] p-3 overflow-x-auto text-xs font-mono text-[var(--text-primary)]">
                {JSON.stringify(selected.details.expected_vs_observed ?? {}, null, 2)}
              </pre>
            </Disclosure>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
