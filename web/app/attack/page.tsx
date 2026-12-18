"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangleIcon,
  Button,
  Callout,
  Card,
  CheckCircleIcon,
  Disclosure,
  Modal,
  RefreshIcon,
  StatusPill,
  Stepper,
  XCircleIcon,
  useToast,
} from "@/components/ui";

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

const DEMO_STEPS = [
  { label: "Issue", description: "Seeded record" },
  { label: "Verify", description: "Baseline clean" },
  { label: "Attack", description: "Insider tamper" },
  { label: "Detect", description: "Monitor poll" },
  { label: "Compare", description: "Naive vs log" },
];

export default function AttackModePage() {
  const { pushToast } = useToast();
  const [disabled, setDisabled] = useState(false);
  const [presenterMode, setPresenterMode] = useState(false);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [dept, setDept] = useState<"revenue" | "land" | "rti">("revenue");
  const [ref, setRef] = useState("");
  const [step, setStep] = useState(0);
  const [activeAttackId, setActiveAttackId] = useState<string | null>(null);
  const [lastAttack, setLastAttack] = useState<AttackResponse | null>(null);
  const [lastPoll, setLastPoll] = useState<PollResponse | null>(null);
  const [compare, setCompare] = useState<CompareResult | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/attacks/catalog")
      .then(async (r) => {
        if (r.status === 403) {
          setDisabled(true);
          return;
        }
        if (r.ok) {
          const d = (await r.json()) as { attacks: CatalogItem[] };
          setCatalog(d.attacks || []);
        }
      })
      .catch(() => setError("Could not reach the Demo Attack Simulator service."));
  }, []);

  // Pre-fill a valid synthetic record reference for the chosen department
  useEffect(() => {
    fetch(`/api/departments/${dept}/records`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        const list = (d?.records || []) as Array<{ ref: string; status: string }>;
        const active = list.find((rec) => rec.status === "active") || list[0];
        if (active?.ref) setRef(active.ref);
      })
      .catch(() => undefined);
  }, [dept]);

  if (disabled) {
    return (
      <Callout tone="warning" title="Demo Attack Mode is disabled">
        Attack Mode is only available when <code className="font-mono">DEMO_MODE=true</code> is enabled on the server.
      </Callout>
    );
  }

  async function runAttack(item: CatalogItem) {
    setBusy(true);
    setError(null);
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
      if (!r.ok) throw new Error("The attack request could not be completed. Check that a valid record reference is selected.");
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
      pushToast({ tone: "info", title: `Completed scenario: ${item.id}` });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function executeReset() {
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/attacks/reset", { method: "POST" });
      if (!r.ok) throw new Error("Reset failed. Check that the demo attack service is running.");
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
        title: "Demo reset complete",
        description: "Databases wiped, 15 synthetic records reseeded, 0 open alerts.",
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const expectedKinds = lastAttack?.expected_alert_kinds ?? [];
  const actualKinds = Array.from(new Set((lastPoll?.new_alerts || []).map((a) => a.kind)));
  const isBlockedForgery = activeAttackId === "forge-issuer-blocked";
  const isCompromisedKey = activeAttackId === "compromised-key";
  const affected = lastAttack?.affected || {};

  return (
    <div className={`space-y-6 ${presenterMode ? "presenter-mode" : ""}`}>
      {/* Header with Demo mode badge, Presenter mode toggle, and Reset */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill tone="warning">Demo mode</StatusPill>
            <StatusPill tone="neutral">Synthetic data only</StatusPill>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[#131A2E]">
            Live Attack &amp; Detection Demo
          </h1>
          <p className="text-base text-[#334155] presenter-hide max-w-2xl">
            Run real insider and log-operator tampering scenarios against the running stack, trigger an independent monitor poll, and compare a naive database with Pramansetu.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={presenterMode ? "primary" : "secondary"}
            aria-pressed={presenterMode}
            onClick={() => setPresenterMode((v) => !v)}
          >
            {presenterMode ? "Exit presenter mode" : "Presenter mode"}
          </Button>
          <Button variant="danger" disabled={busy} onClick={() => setResetConfirmOpen(true)}>
            <RefreshIcon size={16} />
            <span>Reset demo</span>
          </Button>
        </div>
      </div>

      {/* 5-step stepper (always visible, including presenter mode) */}
      <Stepper steps={DEMO_STEPS} currentIndex={step} />

      {/* Target selector (hidden in presenter mode to keep projector view clean) */}
      <Card className="presenter-hide">
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label htmlFor="atk-dept" className="block text-sm font-semibold text-[#131A2E] mb-1">
              Target department
            </label>
            <select
              id="atk-dept"
              value={dept}
              onChange={(e) => setDept(e.target.value as "revenue" | "land" | "rti")}
              className="min-h-[44px] rounded-[8px] border border-[#94A3B8] px-3 py-2 text-base bg-white text-[#131A2E]"
            >
              <option value="revenue">Revenue</option>
              <option value="land">Land</option>
              <option value="rti">RTI</option>
            </select>
          </div>
          <div className="flex-1 min-w-[220px]">
            <label htmlFor="atk-ref" className="block text-sm font-semibold text-[#131A2E] mb-1">
              Target record reference (for tamper / delete / rollback / compare)
            </label>
            <input
              id="atk-ref"
              value={ref}
              onChange={(e) => setRef(e.target.value)}
              placeholder="e.g. revenue-a1b2c3d4e5f6"
              className="w-full min-h-[44px] rounded-[8px] border border-[#94A3B8] px-3 py-2 font-mono text-sm text-[#131A2E]"
            />
          </div>
        </div>
      </Card>

      {error ? <Callout tone="danger">{error}</Callout> : null}

      {/* Attack scenario cards */}
      <section aria-label="Attack scenarios" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {catalog.map((item) => {
          const isActive = activeAttackId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              disabled={busy}
              onClick={() => void runAttack(item)}
              className={`text-left rounded-[12px] border-2 p-5 transition-all duration-150 cursor-pointer disabled:opacity-55 flex flex-col justify-between gap-3 shadow-[var(--shadow-card)] ${
                isActive
                  ? "border-[#C9A227] bg-[#FFFBEB]"
                  : "border-[#131A2E] bg-white hover:bg-[#F8FAFC]"
              }`}
            >
              <div className="space-y-1.5">
                <div className="font-serif-heading font-bold text-lg text-[#131A2E]">{item.id}</div>
                <p className="text-sm text-[#334155] leading-relaxed">{item.description}</p>
              </div>
              <div className="text-xs font-semibold text-[#1E3A8A] pt-2 border-t border-[#E2E8F0]">
                {item.id === "forge-issuer-blocked"
                  ? "Expected: Prevented at the log (0 monitor alerts)"
                  : item.expected_alert_kinds.length > 0
                    ? `Expected alerts: ${item.expected_alert_kinds.join(", ")}`
                    : "Expected: No monitor alerts"}
              </div>
            </button>
          );
        })}
      </section>

      {/* Current attack outcome panel (honest, real data only) */}
      {lastAttack ? (
        <Card as="section" className="space-y-4 ps-animate-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif-heading text-2xl font-bold text-[#131A2E]">
              Outcome: {activeAttackId || lastAttack.attack}
            </h2>
            {isBlockedForgery ? (
              <StatusPill tone="info">Prevented at the log</StatusPill>
            ) : actualKinds.length > 0 ? (
              <StatusPill tone="danger">
                {actualKinds.length} alert type{actualKinds.length === 1 ? "" : "s"} raised
              </StatusPill>
            ) : (
              <StatusPill tone="neutral">No alerts raised</StatusPill>
            )}
          </div>

          {lastAttack.action_performed ? (
            <p className="text-base text-[#334155]">{lastAttack.action_performed}</p>
          ) : null}

          {/* Special honest breakdown for compromised-key */}
          {isCompromisedKey ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Callout tone="warning" title="1. Before revocation — documented limitation">
                Forged record with stolen key was <strong>accepted</strong> (
                {String(affected.accepted_before_revocation ?? true)}). A stolen key produces valid signatures until revoked — this is NOT a detection.
              </Callout>
              <Callout tone="info" title="2. Suspect window flagged">
                Records signed in the compromise window flagged as <code className="font-mono">suspect_window</code>:{" "}
                <strong>{String(affected.suspect_window_flagged ?? "—")}</strong>
              </Callout>
              <Callout tone="success" title="3. Post-revocation forgery prevented">
                Rejected at the Trust Log after <code className="font-mono">key_revoke</code>:{" "}
                <strong>{String(affected.post_revocation_rejected ?? "—")}</strong>
              </Callout>
              <Callout tone="danger" title="4. Colluding-log forgery alerted">
                Forced post-revocation entry raised:{" "}
                <strong>{actualKinds.join(", ") || "No alerts"}</strong>
              </Callout>
            </div>
          ) : null}

          {/* Expected vs Actually Raised side-by-side */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[10px] border border-[#D5DCE6] bg-[#F8FAFC] p-4">
            <div>
              <p className="text-xs uppercase font-semibold text-[#475569]">Expected alerts</p>
              <p className="text-base font-semibold text-[#131A2E] mt-1">
                {isBlockedForgery
                  ? "None (prevented at the log)"
                  : expectedKinds.length > 0
                    ? expectedKinds.join(", ")
                    : "No alerts"}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase font-semibold text-[#475569]">Alerts actually raised</p>
              <p className="text-base font-semibold text-[#131A2E] mt-1">
                {actualKinds.length > 0 ? actualKinds.join(", ") : "No alerts"}
              </p>
            </div>
          </div>

          <Disclosure label="Show raw scenario output" hideLabel="Hide raw scenario output" className="presenter-hide">
            <pre className="bg-white border border-[#D5DCE6] rounded-[8px] p-3 text-xs font-mono overflow-x-auto">
              {JSON.stringify(lastAttack, null, 2)}
            </pre>
          </Disclosure>
        </Card>
      ) : (
        <Callout tone="info" title="Clean baseline — no alerts">
          Pick any attack scenario above to run it live against the running services.
        </Callout>
      )}

      {/* Real Naive vs Pramansetu comparison panel */}
      {compare ? (
        <section aria-label="Naive system versus Pramansetu comparison" className="grid grid-cols-1 md:grid-cols-2 gap-4 ps-animate-in">
          <div className="rounded-[12px] border-2 border-[#94A3B8] bg-[#F8FAFC] p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading text-2xl font-bold text-[#334155]">Naive System</h2>
              <StatusPill tone="neutral">Trusts local DB</StatusPill>
            </div>
            <div className="flex items-center gap-2 text-xl font-bold text-[#131A2E]">
              {compare.naive_system.status.toLowerCase() === "valid" ? (
                <CheckCircleIcon size={24} className="text-[#475569]" />
              ) : (
                <AlertTriangleIcon size={24} className="text-[#78350F]" />
              )}
              <span>Naive system says {compare.naive_system.status.toUpperCase()}</span>
            </div>
            <p className="text-sm text-[#475569]">
              Reads only the department database with no independent log snapshot or audit trail.
            </p>
          </div>

          <div
            className={`rounded-[12px] border-2 p-6 space-y-3 ${
              compare.pramansetu.verdict === "verified"
                ? "border-[#86EFAC] bg-[#ECFDF3] text-[#14532D]"
                : "border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif-heading text-2xl font-bold text-current">Pramansetu</h2>
              <StatusPill tone={compare.pramansetu.verdict === "verified" ? "success" : "danger"}>
                {compare.pramansetu.verdict === "verified" ? "Matches log" : "Tampering flagged"}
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
                  ? "Pramansetu says MATCHES LOG"
                  : "Pramansetu says MISMATCH"}
              </span>
            </div>
            <p className="text-sm">
              Record fingerprint match: <strong>{String(compare.pramansetu.commitment_match)}</strong> · Open alerts:{" "}
              <strong>{compare.pramansetu.open_alerts.map((a) => a.kind).join(", ") || "no alerts"}</strong>
            </p>
          </div>
        </section>
      ) : null}

      {/* Confirmation modal for Reset demo */}
      <Modal
        open={resetConfirmOpen}
        title="Reset demo databases?"
        onClose={() => setResetConfirmOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetConfirmOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} loadingText="Resetting..." onClick={() => void executeReset()}>
              Confirm reset
            </Button>
          </>
        }
      >
        <p>
          This wipes the demo Trust Log, Department, and Monitor databases, re-enrols the three department keys, reseeds 15 synthetic records, and refreshes <code className="font-mono">trust.json</code> so the monitor returns to 0 open alerts.
        </p>
      </Modal>
    </div>
  );
}
