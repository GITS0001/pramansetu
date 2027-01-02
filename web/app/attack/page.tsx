"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BACKEND_UNAVAILABLE_TOOLTIP,
  BackendUnavailableBanner,
} from "@/components/BackendUnavailableBanner";
import { useLanguage } from "@/components/LanguageProvider";
import {
  AlertTriangleIcon,
  Button,
  Callout,
  Card,
  CardSkeleton,
  CheckCircleIcon,
  Disclosure,
  EmptyState,
  Modal,
  RefreshIcon,
  StatusPill,
  Stepper,
  XCircleIcon,
  useToast,
} from "@/components/ui";
import { ATTACK_I18N } from "@/lib/i18nWorkspaces";

interface CatalogItem {
  id: string;
  description: string;
  expected_alert_kinds: string[];
}

interface AttackResponse {
  attack?: string;
  action_performed?: string;
  affected?: Record<string, unknown>;
  expected_alert_kinds?: string[];
  notes?: string;
}

interface PollResponse {
  alerts_raised?: number;
  new_alerts?: Array<{ kind: string; severity?: string; id?: number }>;
}

interface CompareResult {
  dept: string;
  ref: string;
  naive_system: { status: string; version?: number };
  pramansetu: { commitment_match: boolean; open_alerts: Array<{ kind: string }>; verdict: string };
}

export default function AttackModePage() {
  const { lang } = useLanguage();
  const c = ATTACK_I18N[lang];
  const { pushToast } = useToast();
  const [disabled, setDisabled] = useState(false);
  const [presenterMode, setPresenterMode] = useState(false);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [dept, setDept] = useState<"revenue" | "land" | "rti">("revenue");
  const [ref, setRef] = useState("");
  const [step, setStep] = useState(0);
  const [activeAttackId, setActiveAttackId] = useState<string | null>(null);
  const [lastAttack, setLastAttack] = useState<AttackResponse | null>(null);
  const [lastPoll, setLastPoll] = useState<PollResponse | null>(null);
  const [compare, setCompare] = useState<CompareResult | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorKind, setErrorKind] = useState<"catalog" | "attack" | "reset" | null>(null);
  const backendDown = errorKind === "catalog";

  useEffect(() => {
    fetch("/api/attacks/catalog")
      .then(async (r) => {
        if (r.status === 403) {
          setDisabled(true);
          return;
        }
        if (!r.ok) {
          setErrorKind("catalog");
          return;
        }
        const d = (await r.json()) as { attacks: CatalogItem[] };
        setCatalog(d.attacks || []);
      })
      .catch(() => setErrorKind("catalog"))
      .finally(() => setLoadingCatalog(false));
  }, []);

  // Pre-fill a valid synthetic record reference only once the live attack catalog is available
  useEffect(() => {
    if (disabled || loadingCatalog || catalog.length === 0) return;
    fetch(`/api/departments/${dept}/records`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = (d?.records || []) as Array<{ ref: string; status: string }>;
        const active = list.find((rec) => rec.status === "active") || list[0];
        if (active?.ref) setRef(active.ref);
      })
      .catch(() => undefined);
  }, [dept, disabled, loadingCatalog, catalog.length]);

  if (disabled) {
    return (
      <div className="space-y-5 ps-animate-in">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone="warning">{c.demoPill}</StatusPill>
            <StatusPill tone="neutral">{c.syntheticPill}</StatusPill>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            {c.title}
          </h1>
        </div>
        <Callout tone="warning" title={c.disabledTitle}>
          <div className="space-y-3">
            <p>
              {c.disabledBeforeCode}
              <code className="font-mono">DEMO_MODE=true</code>
              {c.disabledAfterCode}
            </p>
            <Link
              href="/#security"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[var(--brand-cta)] hover:bg-[var(--brand-cta-hover)] px-4 py-2 text-sm font-semibold text-white transition-colors"
            >
              {lang === "hi"
                ? "होम पेज पर इंटरैक्टिव सिक्योरिटी सिम्युलेटर देखें →"
                : lang === "mr"
                  ? "होम पेजवर इंटरअॅक्टिव्ह सिक्युरिटी सिम्युलेटर पहा →"
                  : "Open interactive Security Simulator →"}
            </Link>
          </div>
        </Callout>
      </div>
    );
  }

  async function runAttack(item: CatalogItem) {
    setBusy(true);
    setErrorKind(null);
    setActiveAttackId(item.id);
    setCompare(null);
    setLastPoll(null);
    setStep(2);

    try {
      let attack = item.id;
      let payload: Record<string, unknown> = { dept, ref };
      if (item.id === "backdate" || item.id === "compromised-key") payload = { dept };
      if (item.id === "log-rewrite") payload = { index: 3 };
      if (item.id === "log-shrink") payload = { count: 1 };
      if (item.id === "split-view") payload = {};
      if (item.id === "forge-issuer-blocked") {
        attack = "forge-issuer";
        payload = { mode: "blocked" };
      }
      if (item.id === "forge-issuer-colluding") {
        attack = "forge-issuer";
        payload = { mode: "colluding-log" };
      }

      const r = await fetch("/api/attacks/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ attack, payload }),
      });
      if (!r.ok) throw new Error("attack");
      const atkData = (await r.json()) as AttackResponse;
      setLastAttack(atkData);

      setStep(3);
      const pollResp = await fetch("/api/monitor/poll", { method: "POST" });
      const pollData = pollResp.ok ? ((await pollResp.json()) as PollResponse) : { alerts_raised: 0, new_alerts: [] };
      setLastPoll(pollData);

      if (ref && ["tamper", "delete", "rollback"].includes(item.id)) {
        setStep(4);
        const cmpResp = await fetch(`/api/attacks/compare?dept=${dept}&ref=${encodeURIComponent(ref)}`);
        if (cmpResp.ok) setCompare((await cmpResp.json()) as CompareResult);
      } else {
        setStep(4);
      }
      pushToast({ tone: "info", title: c.toastCompleted(item.id) });
    } catch {
      setErrorKind("attack");
    } finally {
      setBusy(false);
    }
  }

  async function executeReset() {
    setBusy(true);
    setErrorKind(null);
    try {
      const r = await fetch("/api/attacks/reset", { method: "POST" });
      if (!r.ok) throw new Error("reset");
      setLastAttack(null);
      setLastPoll(null);
      setCompare(null);
      setActiveAttackId(null);
      setStep(0);
      setResetConfirmOpen(false);
      // Reload a fresh active ref for the current department
      const recResp = await fetch(`/api/departments/${dept}/records`);
      if (recResp.ok) {
        const d = (await recResp.json()) as { records?: Array<{ ref: string; status: string }> };
        const active = d.records?.find((x) => x.status === "active") || d.records?.[0];
        if (active?.ref) setRef(active.ref);
      }
      pushToast({
        tone: "success",
        title: c.toastResetTitle,
        description: c.toastResetDesc,
      });
    } catch {
      setErrorKind("reset");
    } finally {
      setBusy(false);
    }
  }

  const expectedKinds = lastAttack?.expected_alert_kinds ?? [];
  const actualKinds = Array.from(new Set((lastPoll?.new_alerts || []).map((a) => a.kind)));
  const isBlockedForgery = activeAttackId === "forge-issuer-blocked";
  const isCompromisedKey = activeAttackId === "compromised-key";
  const affected = lastAttack?.affected || {};
  const errorText =
    errorKind === "catalog"
      ? c.errCatalog
      : errorKind === "attack"
        ? c.errAttack
        : errorKind === "reset"
          ? c.errReset
          : null;

  return (
    <div className={`space-y-6 ps-animate-in ${presenterMode ? "presenter-mode" : ""}`}>
      {/* Header with Demo mode badge, Presenter mode toggle, and Reset */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone="warning">{c.demoPill}</StatusPill>
            <StatusPill tone="neutral">{c.syntheticPill}</StatusPill>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            {c.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] presenter-hide max-w-2xl leading-[1.6]">
            {c.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={presenterMode ? "primary" : "secondary"}
            aria-pressed={presenterMode}
            onClick={() => setPresenterMode((v) => !v)}
          >
            {presenterMode ? c.presenterExit : c.presenterEnter}
          </Button>
          <Button
            variant="danger"
            disabled={busy || backendDown}
            title={backendDown ? BACKEND_UNAVAILABLE_TOOLTIP : undefined}
            onClick={() => setResetConfirmOpen(true)}
          >
            <RefreshIcon size={16} />
            <span>{c.resetDemo}</span>
          </Button>
        </div>
      </div>

      {backendDown ? <BackendUnavailableBanner /> : null}

      {/* 5-step stepper */}
      <Stepper steps={c.steps} currentIndex={step} />

      {/* Target selector */}
      <Card className="presenter-hide bg-[var(--bg-band)]">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label htmlFor="atk-dept" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">
              {c.targetDeptLabel}
            </label>
            <select
              id="atk-dept"
              value={dept}
              onChange={(e) => setDept(e.target.value as "revenue" | "land" | "rti")}
              className="min-h-[44px] rounded-[10px] border border-[var(--border-strong)] pl-3.5 pr-8 py-2 text-base bg-[var(--bg-input)] text-[var(--text-primary)]"
            >
              <option value="revenue">{c.depts.revenue}</option>
              <option value="land">{c.depts.land}</option>
              <option value="rti">{c.depts.rti}</option>
            </select>
          </div>
          <div className="flex-1 min-w-[220px]">
            <label htmlFor="atk-ref" className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5">
              {c.targetRefLabel}
            </label>
            <input
              id="atk-ref"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder={c.targetRefPlaceholder}
              className="w-full min-h-[44px] rounded-[10px] border border-[var(--border-strong)] px-3.5 py-2 font-mono text-sm bg-[var(--bg-input)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
            />
          </div>
        </div>
      </Card>

      {errorText && !backendDown ? <Callout tone="danger">{errorText}</Callout> : null}

      {/* Attack scenario cards */}
      {loadingCatalog ? (
        <CardSkeleton lines={3} />
      ) : catalog.length > 0 ? (
        <section aria-label={c.scenariosAria} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {catalog.map((item) => {
            const isActive = activeAttackId === item.id;
            const desc = c.catalogDescriptions[item.id] || item.description;
            return (
              <button
                key={item.id}
                type="button"
                disabled={busy || backendDown}
                title={backendDown ? BACKEND_UNAVAILABLE_TOOLTIP : undefined}
                onClick={() => void runAttack(item)}
                className={`text-left rounded-[14px] border p-5 transition-all duration-150 cursor-pointer disabled:opacity-55 flex flex-col justify-between gap-3.5 shadow-[var(--shadow-card)] ${
                  isActive
                    ? "border-2 border-[var(--status-warning-border)] bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-band)] text-[var(--text-primary)]"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="font-mono font-bold text-base tracking-tight">{item.id}</div>
                  <p className={`text-sm leading-relaxed ${isActive ? "opacity-95" : "text-[var(--text-secondary)]"}`}>
                    {desc}
                  </p>
                </div>
                <div
                  className={`text-xs font-semibold pt-2.5 border-t ${
                    isActive
                      ? "border-[var(--status-warning-border)] text-[var(--status-warning-text)]"
                      : "border-[var(--border-subtle)] text-[var(--accent-text)]"
                  }`}
                >
                  {item.id === "forge-issuer-blocked"
                    ? c.expectedBlocked
                    : item.expected_alert_kinds.length > 0
                      ? `${c.expectedAlertsPrefix}${item.expected_alert_kinds.join(", ")}`
                      : c.expectedNone}
                </div>
              </button>
            );
          })}
        </section>
      ) : !errorText ? (
        <EmptyState
          title={c.noScenariosTitle}
          description={c.noScenariosDesc}
        />
      ) : null}

      {/* Current attack outcome panel */}
      {lastAttack ? (
        <Card as="section" className="space-y-4 ps-animate-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-heading text-2xl font-bold text-[var(--text-primary)]">
              {c.outcomePrefix} {activeAttackId || lastAttack.attack}
            </h2>
            {isBlockedForgery ? (
              <StatusPill tone="info">{c.preventedPill}</StatusPill>
            ) : actualKinds.length > 0 ? (
              <StatusPill tone="danger">
                {c.alertsRaisedPill(actualKinds.length)}
              </StatusPill>
            ) : (
              <StatusPill tone="neutral">{c.noAlertsPill}</StatusPill>
            )}
          </div>

          {lastAttack.action_performed ? (
            <p className="text-base text-[var(--text-secondary)]">{lastAttack.action_performed}</p>
          ) : null}

          {isCompromisedKey ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Callout tone="warning" title={c.compromised1Title}>
                {c.compromised1BodyBefore}
                <strong>{c.compromised1Accepted}</strong> (
                {String(affected.accepted_before_revocation ?? true)}).{c.compromised1BodyAfter}
              </Callout>
              <Callout tone="info" title={c.compromised2Title}>
                {c.compromised2BodyBefore}
                <code className="font-mono">suspect_window</code>
                {c.compromised2BodyAfter}
                <strong>{String(affected.suspect_window_flagged ?? "—")}</strong>
              </Callout>
              <Callout tone="success" title={c.compromised3Title}>
                {c.compromised3BodyBefore}
                <code className="font-mono">key_revoke</code>
                {c.compromised3BodyAfter}
                <strong>{String(affected.post_revocation_rejected ?? "—")}</strong>
              </Callout>
              <Callout tone="danger" title={c.compromised4Title}>
                {c.compromised4Body}
                <strong>{actualKinds.join(", ") || c.noAlertsText}</strong>
              </Callout>
            </div>
          ) : null}

          {/* Expected vs Actually Raised side-by-side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[12px] border border-[var(--border-subtle)] bg-[var(--bg-band)] p-4">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                {c.expectedAlertsLabel}
              </p>
              <p className="text-base font-semibold text-[var(--text-primary)] mt-1">
                {isBlockedForgery
                  ? c.nonePrevented
                  : expectedKinds.length > 0
                    ? expectedKinds.join(", ")
                    : c.noAlertsText}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[var(--text-muted)]">
                {c.actualAlertsLabel}
              </p>
              <p className="text-base font-semibold text-[var(--text-primary)] mt-1">
                {actualKinds.length > 0 ? actualKinds.join(", ") : c.noAlertsText}
              </p>
            </div>
          </div>

          <Disclosure label={c.showRaw} hideLabel={c.hideRaw} className="presenter-hide">
            <pre className="bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-[10px] p-3 text-xs font-mono overflow-x-auto text-[var(--text-primary)]">
              {JSON.stringify(lastAttack, null, 2)}
            </pre>
          </Disclosure>
        </Card>
      ) : !loadingCatalog && catalog.length > 0 ? (
        <Callout tone="info" title={c.cleanTitle}>
          {c.cleanDesc}
        </Callout>
      ) : null}

      {/* Real Naive vs Pramansetu comparison panel */}
      {compare ? (
        <section aria-label={c.compareAria} className="grid grid-cols-1 md:grid-cols-2 gap-4 ps-animate-in">
          <div className="rounded-[14px] border-2 border-[var(--border-strong)] bg-[var(--bg-band)] p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading text-2xl font-bold text-[var(--text-primary)]">{c.naiveTitle}</h2>
              <StatusPill tone="neutral">{c.trustsLocalDb}</StatusPill>
            </div>
            <div className="flex items-center gap-2 text-xl font-bold text-[var(--text-primary)]">
              {compare.naive_system.status.toLowerCase() === "valid" ? (
                <CheckCircleIcon size={24} className="text-[var(--text-muted)]" />
              ) : (
                <AlertTriangleIcon size={24} className="text-[var(--amber-text)]" />
              )}
              <span>
                {c.naiveSaysPrefix}
                {compare.naive_system.status.toUpperCase()}
              </span>
            </div>
            <p className="text-sm text-[var(--text-muted)]">
              {c.naiveDesc}
            </p>
          </div>

          <div
            className={`rounded-[14px] border-2 p-6 space-y-3 ${
              compare.pramansetu.verdict === "verified"
                ? "border-[var(--status-success-border)] bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                : "border-[var(--status-danger-border)] bg-[var(--status-danger-bg)] text-[var(--status-danger-text)]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading text-2xl font-bold text-current">{c.pramansetuTitle}</h2>
              <StatusPill tone={compare.pramansetu.verdict === "verified" ? "success" : "danger"}>
                {compare.pramansetu.verdict === "verified" ? c.matchesLogPill : c.tamperingFlaggedPill}
              </StatusPill>
            </div>
            <div className="flex items-center gap-2 text-xl font-bold">
              {compare.pramansetu.verdict === "verified" ? (
                <CheckCircleIcon size={24} />
              ) : (
                <XCircleIcon size={24} />
              )}
              <span>
                {compare.pramansetu.verdict === "verified"
                  ? c.pramansetuMatches
                  : c.pramansetuMismatch}
              </span>
            </div>
            <p className="text-sm">
              {c.fingerprintMatchLabel} <strong>{String(compare.pramansetu.commitment_match)}</strong> ·{" "}
              {c.openAlertsLabel}{" "}
              <strong>{compare.pramansetu.open_alerts.map((a) => a.kind).join(", ") || c.noAlertsText}</strong>
            </p>
          </div>
        </section>
      ) : null}

      {/* Confirmation modal for Reset demo */}
      <Modal
        open={resetConfirmOpen}
        title={c.resetModalTitle}
        onClose={() => setResetConfirmOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetConfirmOpen(false)}>
              {c.cancel}
            </Button>
            <Button variant="danger" loading={busy} loadingText={c.resetting} onClick={() => void executeReset()}>
              {c.confirmReset}
            </Button>
          </>
        }
      >
        <p>
          {c.resetModalBodyBefore}
          <code className="font-mono text-[var(--text-primary)]">trust.json</code>
          {c.resetModalBodyAfter}
        </p>
      </Modal>
    </div>
  );
}
