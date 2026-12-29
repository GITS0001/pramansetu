"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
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

const PLAIN_ALERT_TITLES: Record<string, string> = {
  RECORD_TAMPERED: "A record was changed after it was logged",
  RECORD_DELETED: "A logged record is missing from department storage",
  BACKDATED: "A record date does not match when it was logged",
  CONSISTENCY_FAIL: "The log failed its append-only history check",
  ROOT_MISMATCH: "The log snapshot does not match its entries",
  LOG_ENTRY_CHANGED: "A previously observed log entry was altered",
  LOG_SHRANK: "The log shrank below a previously seen size",
  SPLIT_VIEW: "Two conflicting log snapshots exist",
  BAD_CHECKPOINT_SIG: "A log snapshot signature failed verification",
  BAD_ISSUER_SIGNATURE: "A signing key or signature check failed",
};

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
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const seenAlertIdsRef = useRef<Set<number>>(new Set());
  const initializedRef = useRef(false);

  const refresh = useCallback(async () => {
    try {
      const [aResp, cResp, stResp] = await Promise.all([
        fetchWithRetry("/api/monitor/alerts?limit=100"),
        fetchWithRetry("/api/monitor/checkpoints"),
        fetchWithRetry("/api/monitor/status"),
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
          setAnnouncement(
            newlyAdded.length === 1
              ? `New auditor alert: ${PLAIN_ALERT_TITLES[newlyAdded[0].kind] || newlyAdded[0].kind}.`
              : `${newlyAdded.length} new auditor alerts raised.`,
          );
        }
      }
      setCheckpoints((((await cResp.json()) as { checkpoints: CheckpointItem[] }).checkpoints || []));
      setStatusData((await stResp.json()) as MonitorStatus);
      setLastUpdated(new Date().toLocaleTimeString());
      setError(null);
    } catch {
      setError("Could not reach the independent Monitor service right now.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-refresh every 3s; pause while detail modal is open or browser tab is hidden
  useEffect(() => {
    void refresh();
    const id = setInterval(() => {
      if (selected !== null) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
      void refresh();
    }, 3000);
    return () => clearInterval(id);
  }, [refresh, selected]);

  async function runPollNow() {
    setPolling(true);
    try {
      const r = await fetch("/api/monitor/poll", { method: "POST" });
      if (!r.ok) throw new Error("Poll failed");
      await refresh();
      pushToast({ tone: "info", title: "Audit poll completed" });
    } catch {
      setError("Could not trigger an immediate poll. Check that the Monitor service is running.");
      pushToast({ tone: "error", title: "Poll could not be started" });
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
        title: `Alert #${alert.id} acknowledged`,
        description: "Recorded as acknowledged in the monitor database.",
      });
    } catch {
      pushToast({ tone: "error", title: "Could not acknowledge alert" });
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

  return (
    <div className="space-y-6 ps-animate-in">
      {/* Polite live region for newly raised alerts (announced once per alert ID) */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <EyeIcon size={14} />
            <span>Independent auditor · Separate evidence store</span>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            Auditor Monitor Dashboard
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-[1.6]">
            Independent evidence store checking log snapshots, department fingerprints, and witnesses.
            {lastUpdated ? (
              <span className="text-sm text-[var(--text-muted)]">
                {" "}
                · Last updated {lastUpdated}
                {selected ? " (auto-refresh paused while viewing details)" : " (refreshes every 3 s)"}
              </span>
            ) : null}
          </p>
        </div>
        <Button
          variant="primary"
          size="lg"
          loading={polling}
          loadingText="Running audit poll..."
          onClick={() => void runPollNow()}
        >
          <RefreshIcon size={18} />
          <span>Run poll now</span>
        </Button>
      </div>

      {error ? (
        <Callout tone="warning" title="Monitor connection issue">
          {error}
        </Callout>
      ) : null}

      {/* Compact civic status board header */}
      <Card as="section" aria-label="Monitor status board" padding="none" className="p-4 sm:p-6 bg-[var(--bg-band)]">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 lg:divide-x divide-[var(--border-subtle)]">
          <div className="pt-1 sm:pt-0">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">Open alerts</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {error && statusData === null ? (
                <>
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    —
                  </span>
                  <StatusPill tone="warning">Monitor offline</StatusPill>
                </>
              ) : (
                <>
                  <span className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                    {openAlerts.length}
                  </span>
                  <StatusPill tone={openAlerts.length > 0 ? "danger" : "success"}>
                    {openAlerts.length > 0 ? `${highOpen} high · ${otherOpen} other` : "No open alerts"}
                  </StatusPill>
                </>
              )}
            </div>
          </div>

          <div className="pt-3 sm:pt-0 lg:pl-5">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">Entries mirrored</p>
            <p className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] mt-1">
              {statusData?.entries_mirrored ?? "—"}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Independent append-only copy</p>
          </div>

          <div className="pt-3 sm:pt-0 lg:pl-5">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">Last audit poll</p>
            <p className="text-sm font-mono text-[var(--text-primary)] mt-1.5 break-all">
              {statusData?.last_poll?.finished_at || "—"}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {statusData?.last_poll?.ok === true
                ? "Completed cleanly"
                : statusData?.last_poll?.ok === false
                  ? "Completed with errors"
                  : "Waiting for first poll"}
            </p>
          </div>

          <div className="pt-3 sm:pt-0 lg:pl-5">
            <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">Independent witnesses</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {witnessEntries.length === 0 ? (
                <StatusPill tone="neutral">Not configured</StatusPill>
              ) : (
                witnessEntries.map(([wid, wstatus]) => (
                  <StatusPill key={wid} tone={witnessTone(wstatus)}>
                    {wid}: {wstatus}
                  </StatusPill>
                ))
              )}
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-1">Status only — lag is never an alert</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Alerts list */}
        <Card as="section" className="lg:col-span-2 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">
              Audit Alerts ({filteredAlerts.length})
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="alert-status-filter" className="sr-only">
                Filter by status
              </label>
              <select
                id="alert-status-filter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "all" | "open" | "acknowledged")}
                className="min-h-[44px] rounded-[10px] border border-[var(--border-strong)] pl-3 pr-8 py-1.5 text-sm bg-[var(--bg-input)] text-[var(--text-primary)]"
              >
                <option value="all">All statuses</option>
                <option value="open">Open only</option>
                <option value="acknowledged">Acknowledged</option>
              </select>

              <label htmlFor="alert-kind-filter" className="sr-only">
                Filter by alert type
              </label>
              <select
                id="alert-kind-filter"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
                className="min-h-[44px] rounded-[10px] border border-[var(--border-strong)] pl-3 pr-8 py-1.5 text-sm bg-[var(--bg-input)] text-[var(--text-primary)]"
              >
                <option value="all">All alert types</option>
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
          ) : error && statusData === null && alerts.length === 0 ? (
            <EmptyState
              title="Monitor service unavailable"
              description="Start the independent Monitor service to load live audit alerts and stored evidence."
            />
          ) : filteredAlerts.length === 0 ? (
            <EmptyState
              title="No matching alerts"
              description="Everything checked by the independent monitor matches its stored evidence."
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
                        {a.status === "open" ? `${a.severity.toUpperCase()} · Open` : "Acknowledged"}
                      </StatusPill>
                      <code className="text-xs font-mono text-[var(--text-muted)]">{a.kind}</code>
                      <span className="text-xs text-[var(--text-muted)]">
                        {a.dept ? `${a.dept} / ` : ""}
                        {a.ref || (a.log_index !== null ? `position #${a.log_index}` : "log")}
                      </span>
                    </div>
                    <p className="font-semibold text-base text-[var(--text-primary)]">
                      {PLAIN_ALERT_TITLES[a.kind] || a.kind}
                    </p>
                    {a.details.observed ? (
                      <p className="text-sm text-[var(--text-secondary)]">{a.details.observed}</p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="secondary" onClick={() => setSelected(a)}>
                      Inspect
                    </Button>
                    {a.status === "open" ? (
                      <Button
                        variant="primary"
                        loading={ackBusy}
                        onClick={() => void ackAlert(a)}
                      >
                        Acknowledge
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
              Log Snapshot Timeline
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)]">
            Untrusted snapshots are preserved as evidence and never replace the trusted baseline.
          </p>
          {checkpoints.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">No snapshots observed yet.</p>
          ) : (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {checkpoints.slice(0, 12).map((cp) => (
                <li key={cp.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)]">Snapshot #{cp.size}</span>
                    <StatusPill tone={cp.trusted ? "success" : "danger"}>
                      {cp.trusted ? "Trusted" : "Untrusted"}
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

      {/* Alert detail drawer/modal (pauses auto-refresh while open; redacted evidence only) */}
      <Modal
        open={Boolean(selected)}
        title={selected ? PLAIN_ALERT_TITLES[selected.kind] || selected.kind : ""}
        onClose={() => setSelected(null)}
        footer={
          selected ? (
            <>
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close
              </Button>
              {selected.status === "open" ? (
                <Button
                  variant="primary"
                  loading={ackBusy}
                  onClick={() => void ackAlert(selected)}
                >
                  Acknowledge alert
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
                {selected.status === "open" ? `${selected.severity.toUpperCase()} · Open` : "Acknowledged"}
              </StatusPill>
              <code className="text-xs font-mono bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)] px-2 py-1 rounded-[6px]">
                Alert #{selected.id} · {selected.kind}
              </code>
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--text-muted)]">
                What happened
              </h3>
              <p className="text-base text-[var(--text-primary)]">
                {selected.details.observed || "No summary provided."}
              </p>
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-xs uppercase tracking-wider text-[var(--text-muted)]">
                What to do next
              </h3>
              <p className="text-base text-[var(--text-primary)]">
                {selected.details.recommended_next_step ||
                  "Escalate to the department officer and preserve log evidence."}
              </p>
            </div>

            <Disclosure label="Show technical evidence (redacted)" hideLabel="Hide technical evidence">
              <p className="text-xs text-[var(--text-muted)]">
                Failed check: <code className="font-mono text-[var(--text-primary)]">{selected.details.failed_check || "—"}</code>
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                First seen: {selected.first_seen} · Last seen: {selected.last_seen}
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
