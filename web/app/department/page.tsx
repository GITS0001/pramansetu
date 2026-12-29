"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  AlertNoticeIllustration,
  Button,
  Callout,
  Card,
  CardSkeleton,
  CloseIcon,
  CopyButton,
  DownloadIcon,
  EmptyState,
  Modal,
  PenToolIcon,
  ResponsiveTable,
  StatusPill,
  SuccessCheckIllustration,
  Tabs,
  useToast,
} from "@/components/ui";
import { fetchWithRetry } from "@/lib/fetchRetry";

type Dept = "revenue" | "land" | "rti";

interface DeptRecord {
  dept: string;
  ref: string;
  version: number;
  status: string;
  record: Record<string, unknown>;
  log_index: number;
  created_at: string;
}

interface FieldSpec {
  key: string;
  label: string;
  type: "text" | "int";
  placeholder: string;
}

const DEPT_META: Record<Dept, { label: string; recordType: string; fields: FieldSpec[] }> = {
  revenue: {
    label: "Revenue (Income Certificate)",
    recordType: "income_certificate",
    fields: [
      { key: "certificate_no", label: "Certificate number", type: "text", placeholder: "SYNTH-INC-2026-9001" },
      { key: "applicant_alias", label: "Applicant alias (synthetic)", type: "text", placeholder: "Citizen-Sample" },
      { key: "annual_income_inr", label: "Annual income (whole INR)", type: "int", placeholder: "320000" },
      { key: "district_code", label: "District code", type: "text", placeholder: "DIST-01" },
      { key: "financial_year", label: "Financial year", type: "text", placeholder: "2026-27" },
    ],
  },
  land: {
    label: "Land (Land Extract)",
    recordType: "land_extract",
    fields: [
      { key: "parcel_id", label: "Parcel ID", type: "text", placeholder: "SYNTH-PLOT-901" },
      { key: "holder_alias", label: "Holder alias (synthetic)", type: "text", placeholder: "Landholder-Sample" },
      { key: "area_sq_m", label: "Area (whole sq. metres)", type: "int", placeholder: "240" },
      { key: "taluka_code", label: "Taluka code", type: "text", placeholder: "TAL-02" },
      { key: "land_class", label: "Land class", type: "text", placeholder: "residential" },
    ],
  },
  rti: {
    label: "RTI (RTI Reply)",
    recordType: "rti_reply",
    fields: [
      { key: "application_no", label: "Application number", type: "text", placeholder: "SYNTH-RTI-2026-901" },
      { key: "requester_alias", label: "Requester alias (synthetic)", type: "text", placeholder: "Requester-Sample" },
      { key: "public_authority", label: "Public authority", type: "text", placeholder: "Dept-Unit-1" },
      { key: "disclosed_pages", label: "Disclosed pages (whole number)", type: "int", placeholder: "8" },
      { key: "summary", label: "Reply summary", type: "text", placeholder: "Synthetic RTI disclosure summary" },
    ],
  },
};

const SAMPLE_VALUES: Record<Dept, Record<string, string>> = {
  revenue: {
    certificate_no: "SYNTH-INC-2026-9001",
    applicant_alias: "Citizen-Sample",
    annual_income_inr: "320000",
    district_code: "DIST-01",
    financial_year: "2026-27",
  },
  land: {
    parcel_id: "SYNTH-PLOT-901",
    holder_alias: "Landholder-Sample",
    area_sq_m: "240",
    taluka_code: "TAL-02",
    land_class: "residential",
  },
  rti: {
    application_no: "SYNTH-RTI-2026-901",
    requester_alias: "Requester-Sample",
    public_authority: "Dept-Unit-1",
    disclosed_pages: "8",
    summary: "Synthetic RTI disclosure summary",
  },
};

function statusTone(status: string): "success" | "danger" | "neutral" {
  if (status === "active") return "success";
  if (status === "revoked") return "danger";
  return "neutral";
}

function statusLabel(status: string): string {
  if (status === "active") return "Current";
  if (status === "superseded") return "Superseded";
  if (status === "revoked") return "Revoked";
  return status;
}

export default function DepartmentPage() {
  const { pushToast } = useToast();
  const [dept, setDept] = useState<Dept>("revenue");
  const [formValues, setFormValues] = useState<Record<string, string>>(SAMPLE_VALUES.revenue);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [records, setRecords] = useState<DeptRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [issuedPkg, setIssuedPkg] = useState<Record<string, unknown> | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrFullscreen, setQrFullscreen] = useState(false);
  const [qrInfo, setQrInfo] = useState<{ payload: string; size_bytes: number; fits_in_qr: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [historyRef, setHistoryRef] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{
    kind: "correct" | "revoke";
    record: DeptRecord;
  } | null>(null);

  const loadRecords = useCallback(async (targetDept: Dept) => {
    setLoadingList(true);
    try {
      const r = await fetchWithRetry(`/api/departments/${targetDept}/records`);
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = (await r.json()) as { records: DeptRecord[] };
      setRecords(d.records || []);
      setError(null);
    } catch {
      setError("Could not reach the Department service. Check that the backend is running and try again.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    void loadRecords(dept);
  }, [dept, loadRecords]);

  async function showProofAndQr(targetDept: Dept, ref: string, pkg: Record<string, unknown>) {
    setIssuedPkg(pkg);
    const qrResp = await fetch(
      `/api/departments/${targetDept}/records/${encodeURIComponent(ref)}/qr-payload`,
    );
    if (qrResp.ok) {
      const qd = (await qrResp.json()) as { payload: string; size_bytes: number; fits_in_qr: boolean };
      setQrInfo(qd);
      if (qd.fits_in_qr) {
        const url = await QRCode.toDataURL(qd.payload, {
          errorCorrectionLevel: "M",
          margin: 4,
          scale: 5,
          color: { dark: "#000000", light: "#FFFFFF" },
        });
        setQrDataUrl(url);
      } else {
        setQrDataUrl(null);
      }
    }
  }

  function validateAndBuildPayload(): Record<string, unknown> | null {
    const meta = DEPT_META[dept];
    const errs: Record<string, string> = {};
    const out: Record<string, unknown> = { record_type: meta.recordType };

    for (const f of meta.fields) {
      const raw = (formValues[f.key] ?? "").trim();
      if (!raw) {
        errs[f.key] = `Enter a value for ${f.label.toLowerCase()}.`;
        continue;
      }
      if (f.type === "int") {
        if (!/^-?\d+$/.test(raw)) {
          errs[f.key] = "Use a whole number (no decimals).";
          continue;
        }
        out[f.key] = Number.parseInt(raw, 10);
      } else {
        out[f.key] = raw;
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0 ? out : null;
  }

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    const payload = validateAndBuildPayload();
    if (!payload) return;

    setBusy(true);
    setError(null);
    try {
      const r = await fetch(`/api/departments/${dept}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) {
        throw new Error("Could not issue and log this record. Check that the Trust Log is running.");
      }
      const pkg = (await r.json()) as Record<string, unknown>;
      const ref = String((pkg.entry as Record<string, unknown>).ref);
      await showProofAndQr(dept, ref, pkg);
      await loadRecords(dept);
      pushToast({ tone: "success", title: "Record issued and logged", description: `Reference ${ref}` });
    } catch (err) {
      setError((err as Error).message);
      pushToast({ tone: "error", title: "Could not issue record" });
    } finally {
      setBusy(false);
    }
  }

  async function executeConfirmedAction() {
    if (!confirmAction) return;
    const { kind, record: target } = confirmAction;
    setBusy(true);
    setError(null);
    try {
      const url =
        kind === "correct"
          ? `/api/departments/${dept}/records/${encodeURIComponent(target.ref)}/correct`
          : `/api/departments/${dept}/records/${encodeURIComponent(target.ref)}/revoke`;
      const body =
        kind === "correct"
          ? { ...target.record, corrected_at: new Date().toISOString().slice(0, 10) }
          : { reason: "revoked via department portal" };
      const r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!r.ok) {
        throw new Error(`Could not ${kind} this record. It may already be superseded or revoked.`);
      }
      const pkg = (await r.json()) as Record<string, unknown>;
      await showProofAndQr(dept, target.ref, pkg);
      await loadRecords(dept);
      pushToast({
        tone: "success",
        title: kind === "correct" ? "Linked correction logged" : "Record revoked in log",
        description: `Reference ${target.ref} updated with a new linked entry.`,
      });
    } catch (err) {
      setError((err as Error).message);
      pushToast({ tone: "error", title: `Could not ${kind} record` });
    } finally {
      setBusy(false);
      setConfirmAction(null);
    }
  }

  function downloadProofJson() {
    if (!issuedPkg) return;
    const blob = new Blob([JSON.stringify(issuedPkg, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const ref = String((issuedPkg.entry as Record<string, unknown>).ref);
    a.href = url;
    a.download = `${ref}.proof.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const historyVersions = useMemo(
    () => (historyRef ? records.filter((r) => r.ref === historyRef).sort((a, b) => a.version - b.version) : []),
    [historyRef, records],
  );

  const meta = DEPT_META[dept];

  return (
    <div className="space-y-6 ps-animate-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <PenToolIcon size={14} />
            <span>Department workspace · Synthetic records</span>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            Department Issuer Portal
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-[1.6]">
            Issue synthetic records to the transparency log, generate scannable QR proof packages for citizens, and append linked corrections or revocations.
          </p>
        </div>

        <Tabs
          ariaLabel="Choose issuing department"
          activeTab={dept}
          onChange={(next) => {
            setDept(next);
            setFormValues(SAMPLE_VALUES[next]);
            setFieldErrors({});
            setIssuedPkg(null);
            setQrDataUrl(null);
            setQrInfo(null);
          }}
          tabs={[
            { id: "revenue", label: "Revenue" },
            { id: "land", label: "Land" },
            { id: "rti", label: "RTI" },
          ]}
        />
      </div>

      {error ? (
        <Callout tone="warning" title="Could not complete request">
          <div className="flex items-start gap-3">
            <AlertNoticeIllustration size={30} />
            <span>{error}</span>
          </div>
        </Callout>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Guided form */}
        <Card as="section" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">{meta.label}</h2>
            <Button
              variant="secondary"
              onClick={() => {
                setFormValues(SAMPLE_VALUES[dept]);
                setFieldErrors({});
              }}
            >
              Sample fill
            </Button>
          </div>

          <form onSubmit={(e) => void handleIssue(e)} noValidate className="space-y-4">
            {meta.fields.map((field) => {
              const errMsg = fieldErrors[field.key];
              const inputId = `dept-field-${dept}-${field.key}`;
              const errId = `${inputId}-err`;
              return (
                <div key={field.key} className="space-y-1.5">
                  <label htmlFor={inputId} className="block text-sm font-semibold text-[var(--text-primary)]">
                    {field.label}
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    inputMode={field.type === "int" ? "numeric" : "text"}
                    value={formValues[field.key] ?? ""}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    aria-invalid={Boolean(errMsg)}
                    aria-describedby={errMsg ? errId : undefined}
                    className={`w-full min-h-[44px] rounded-[10px] border px-3.5 py-2 text-base text-[var(--text-primary)] bg-[var(--bg-input)] placeholder:text-[var(--text-muted)] ${
                      errMsg ? "border-[var(--status-danger-border)]" : "border-[var(--border-strong)]"
                    }`}
                  />
                  {errMsg ? (
                    <p id={errId} className="text-sm text-[var(--status-danger-text)]">
                      {errMsg}
                    </p>
                  ) : null}
                </div>
              );
            })}

            <div className="pt-1">
              <Button type="submit" variant="primary" size="lg" loading={busy} loadingText="Logging record...">
                Issue &amp; log record
              </Button>
            </div>
          </form>
        </Card>

        {/* Proof package & QR output (sticky only on lg+, never below desktop or in fullscreen) */}
        <Card as="section" padding="none" className="p-4 sm:p-6 space-y-4 lg:sticky lg:top-24">
          <div className="pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">
              Citizen Proof &amp; QR Code
            </h2>
          </div>
          {!issuedPkg ? (
            <EmptyState
              title="No proof selected yet"
              description="Issue a new record on the left, or choose Package on any row below to display its QR code and downloadable proof file."
            />
          ) : (
            <div className="space-y-4 ps-animate-in">
              <div className="rounded-[12px] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4 flex items-start gap-3 text-[var(--status-success-text)]">
                <SuccessCheckIllustration size={32} />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold text-base">Record committed to the transparency log</p>
                  <p>
                    Reference{" "}
                    <code className="font-mono font-semibold">
                      {String((issuedPkg.entry as Record<string, unknown>).ref)}
                    </code>{" "}
                    is ready to hand to the citizen.
                  </p>
                </div>
              </div>

              {qrInfo ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
                  <span>
                    QR payload size: <strong className="text-[var(--text-primary)]">{qrInfo.size_bytes} bytes</strong> (error correction M)
                  </span>
                  <StatusPill tone={qrInfo.fits_in_qr ? "success" : "warning"}>
                    {qrInfo.fits_in_qr ? "Fits in QR (<= 1800 B)" : "Too large for QR — use file"}
                  </StatusPill>
                </div>
              ) : null}

              {qrDataUrl ? (
                <div className="flex flex-col items-center gap-3 p-1 sm:p-4 rounded-[14px] border border-[var(--border-subtle)] bg-[#FFFFFF]">
                  {/* Pure #FFFFFF white quiet-zone container in BOTH Light and Dark themes for reliable QR decoding */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt="Scannable Pramansetu proof QR code"
                    width={280}
                    height={280}
                    className="w-[280px] h-[280px] sm:w-[300px] sm:h-[300px] shrink-0 bg-white block"
                  />
                  <button
                    type="button"
                    onClick={() => setQrFullscreen(true)}
                    className="min-h-[40px] px-4 py-2 rounded-[10px] border border-[#D4D4D8] bg-[#F4F4F5] hover:bg-[#E4E4E7] text-[#09090B] text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Make fullscreen for scanning
                  </button>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={downloadProofJson}>
                  <DownloadIcon size={18} />
                  <span>Download proof file</span>
                </Button>
                {qrInfo ? (
                  <CopyButton text={qrInfo.payload} label="Copy text" copiedLabel="Copied PSP1: text" />
                ) : null}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Records table */}
      <section className="space-y-3.5 pt-2">
        <h2 className="font-serif-heading text-2xl font-bold text-[var(--text-primary)]">
          Issued Records ({dept.toUpperCase()})
        </h2>
        {loadingList ? (
          <CardSkeleton lines={4} />
        ) : records.length === 0 ? (
          <EmptyState
            title="No records issued in this department yet"
            description="Use the form above to issue your first synthetic record."
          />
        ) : (
          <ResponsiveTable
            caption={`Issued records for ${dept}`}
            rows={records}
            rowKey={(r) => `${r.ref}-${r.version}`}
            columns={[
              {
                key: "ref",
                header: "Reference",
                render: (r) => <code className="font-mono text-xs sm:text-sm">{r.ref}</code>,
              },
              {
                key: "version",
                header: "Version",
                render: (r) => <span className="font-medium">v{r.version}</span>,
              },
              {
                key: "status",
                header: "Status",
                render: (r) => <StatusPill tone={statusTone(r.status)}>{statusLabel(r.status)}</StatusPill>,
              },
              {
                key: "index",
                header: "Log position",
                render: (r) => <code className="font-mono">#{r.log_index}</code>,
              },
              {
                key: "actions",
                header: "Actions",
                render: (r) => (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="secondary"
                      onClick={async () => {
                        const resp = await fetch(
                          `/api/departments/${dept}/records/${encodeURIComponent(r.ref)}/package`,
                        );
                        if (resp.ok) await showProofAndQr(dept, r.ref, await resp.json());
                      }}
                    >
                      Package
                    </Button>
                    <Button variant="ghost" onClick={() => setHistoryRef(r.ref)}>
                      History
                    </Button>
                    {r.status === "active" ? (
                      <>
                        <Button
                          variant="secondary"
                          onClick={() => setConfirmAction({ kind: "correct", record: r })}
                        >
                          Correct
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => setConfirmAction({ kind: "revoke", record: r })}
                        >
                          Revoke
                        </Button>
                      </>
                    ) : null}
                  </div>
                ),
              },
            ]}
          />
        )}
      </section>

      {/* Fullscreen QR overlay (pure white background in both themes for reliable scanning) */}
      {qrFullscreen && qrDataUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen QR code"
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 gap-6 text-[#09090B]"
        >
          <p className="font-serif-heading text-xl font-bold text-[#09090B] text-center">
            Scan with Citizen Verifier (/verify)
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt="Fullscreen scannable Pramansetu proof QR code"
            className="w-[min(85vw,420px)] h-[min(85vw,420px)] bg-white block"
          />
          <button
            type="button"
            onClick={() => setQrFullscreen(false)}
            className="min-h-[48px] px-6 py-2.5 rounded-[10px] bg-[#09090B] hover:bg-[#27272A] text-white text-base font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <CloseIcon size={18} />
            <span>Close fullscreen</span>
          </button>
        </div>
      ) : null}

      {/* Version history drawer/modal */}
      <Modal
        open={Boolean(historyRef)}
        title={`Version history (${historyRef ?? ""})`}
        onClose={() => setHistoryRef(null)}
        footer={
          <Button variant="secondary" onClick={() => setHistoryRef(null)}>
            Close
          </Button>
        }
      >
        <p className="text-sm text-[var(--text-muted)]">
          Append-only audit trail: every correction or revocation appends a new linked entry while preserving all prior versions.
        </p>
        <ol className="relative ml-3 border-l-2 border-[var(--border-strong)] space-y-4 pt-1 pb-1">
          {historyVersions.map((v, idx) => {
            const eventKind =
              v.status === "revoked"
                ? "Revoked"
                : v.version === 1
                  ? "Issued"
                  : "Corrected";
            const dotClass =
              v.status === "revoked"
                ? "bg-[var(--danger-solid)] ring-[var(--status-danger-bg)]"
                : v.version === 1
                  ? "bg-[var(--brand-cta)] ring-[var(--wash)]"
                  : "bg-[var(--good-solid)] ring-[var(--status-success-bg)]";
            return (
              <li key={`${v.ref}-${v.version}`} className="pl-5 relative">
                <span
                  aria-hidden="true"
                  className={`absolute -left-[9px] top-1.5 size-4 rounded-full ring-4 ${dotClass}`}
                />
                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-band)] p-3.5 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[var(--panel)] border border-[var(--border-subtle)] text-[var(--text-primary)]">
                        v{v.version}
                      </span>
                      <span className="font-semibold text-sm text-[var(--text-primary)]">
                        {eventKind} · Log #{v.log_index}
                      </span>
                    </div>
                    <StatusPill tone={statusTone(v.status)}>{statusLabel(v.status)}</StatusPill>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    Recorded {v.created_at}
                    {idx > 0 ? ` · Linked from v${historyVersions[idx - 1].version}` : " · Initial entry"}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Modal>

      {/* Confirmation modal for Correct / Revoke */}
      <Modal
        open={Boolean(confirmAction)}
        title={
          confirmAction?.kind === "revoke"
            ? "Revoke this record?"
            : "Append a linked correction?"
        }
        onClose={() => setConfirmAction(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>
              Cancel
            </Button>
            <Button
              variant={confirmAction?.kind === "revoke" ? "danger" : "primary"}
              loading={busy}
              onClick={() => void executeConfirmedAction()}
            >
              {confirmAction?.kind === "revoke" ? "Confirm revocation" : "Confirm correction"}
            </Button>
          </>
        }
      >
        {confirmAction?.kind === "revoke" ? (
          <p>
            This creates a new linked revocation entry for{" "}
            <code className="font-mono font-semibold text-[var(--text-primary)]">{confirmAction.record.ref}</code>. The old
            version stays in the history, and no further corrections can be added afterward.
          </p>
        ) : (
          <p>
            This creates a new linked entry (v{(confirmAction?.record.version ?? 0) + 1}) for{" "}
            <code className="font-mono font-semibold text-[var(--text-primary)]">{confirmAction?.record.ref}</code>; the old
            version stays in the history marked as superseded.
          </p>
        )}
      </Modal>
    </div>
  );
}
