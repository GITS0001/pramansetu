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
    () => (historyRef ? records.filter((r) => r.ref === historyRef).sort((a, b) => b.version - a.version) : []),
    [historyRef, records],
  );

  const meta = DEPT_META[dept];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold text-[#131A2E]">
          Department Issuer Portal
        </h1>
        <p className="text-base text-[#334155] max-w-2xl">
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
        <Card as="section" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-heading text-xl font-bold text-[#131A2E]">{meta.label}</h2>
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
                <div key={field.key} className="space-y-1">
                  <label htmlFor={inputId} className="block text-sm font-semibold text-[#131A2E]">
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
                    className={`w-full min-h-[44px] rounded-[8px] border px-3 py-2 text-base text-[#131A2E] bg-white ${
                      errMsg ? "border-[#991B1B]" : "border-[#94A3B8]"
                    }`}
                  />
                  {errMsg ? (
                    <p id={errId} className="text-sm text-[#991B1B]">
                      {errMsg}
                    </p>
                  ) : null}
                </div>
              );
            })}

            <Button type="submit" variant="primary" size="lg" loading={busy} loadingText="Logging record...">
              Issue &amp; log record
            </Button>
          </form>
        </Card>

        {/* Proof package & QR output (sticky only on lg+, never below desktop or in fullscreen) */}
        <Card as="section" padding="none" className="p-4 sm:p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-serif-heading text-xl font-bold text-[#131A2E]">Citizen Proof &amp; QR Code</h2>
          {!issuedPkg ? (
            <EmptyState
              title="No proof selected yet"
              description="Issue a new record on the left, or choose Package on any row below to display its QR code and downloadable proof file."
            />
          ) : (
            <div className="space-y-4 ps-animate-in">
              <div className="rounded-[12px] border border-[#86EFAC] bg-[#ECFDF3] p-4 flex items-start gap-3 text-[#14532D]">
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
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#334155]">
                  <span>
                    QR payload size: <strong>{qrInfo.size_bytes} bytes</strong> (error correction M)
                  </span>
                  <StatusPill tone={qrInfo.fits_in_qr ? "success" : "warning"}>
                    {qrInfo.fits_in_qr ? "Fits in QR (<= 1800 B)" : "Too large for QR — use file"}
                  </StatusPill>
                </div>
              ) : null}

              {qrDataUrl ? (
                <div className="flex flex-col items-center gap-3 p-1 sm:p-4 rounded-[12px] border border-[#D5DCE6] bg-[#FFFFFF]">
                  {/* Pure white quiet-zone container, never inverted */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrDataUrl}
                    alt="Scannable Pramansetu proof QR code"
                    width={280}
                    height={280}
                    className="w-[280px] h-[280px] sm:w-[300px] sm:h-[300px] shrink-0 bg-white block"
                  />
                  <Button variant="secondary" onClick={() => setQrFullscreen(true)}>
                    Make fullscreen for scanning
                  </Button>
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
      <section className="space-y-3">
        <h2 className="font-serif-heading text-2xl font-bold text-[#131A2E]">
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

      {/* Fullscreen QR overlay (pure white background for reliable scanning) */}
      {qrFullscreen && qrDataUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen QR code"
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 gap-6"
        >
          <p className="font-serif-heading text-xl font-bold text-[#131A2E] text-center">
            Scan with Citizen Verifier (/verify)
          </p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrDataUrl}
            alt="Fullscreen scannable Pramansetu proof QR code"
            className="w-[min(85vw,420px)] h-[min(85vw,420px)] bg-white block"
          />
          <Button variant="primary" size="lg" onClick={() => setQrFullscreen(false)}>
            <CloseIcon size={18} />
            <span>Close fullscreen</span>
          </Button>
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
        <p className="text-sm text-[#475569]">
          Every correction or revocation appends a new linked entry. Older versions stay in the history.
        </p>
        <ul className="divide-y divide-[#E2E8F0]">
          {historyVersions.map((v) => (
            <li key={`${v.ref}-${v.version}`} className="py-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-semibold text-[#131A2E]">
                  Version {v.version} · Log position #{v.log_index}
                </p>
                <p className="text-xs text-[#475569]">Recorded {v.created_at}</p>
              </div>
              <StatusPill tone={statusTone(v.status)}>{statusLabel(v.status)}</StatusPill>
            </li>
          ))}
        </ul>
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
            <code className="font-mono font-semibold">{confirmAction.record.ref}</code>. The old
            version stays in the history, and no further corrections can be added afterward.
          </p>
        ) : (
          <p>
            This creates a new linked entry (v{(confirmAction?.record.version ?? 0) + 1}) for{" "}
            <code className="font-mono font-semibold">{confirmAction?.record.ref}</code>; the old
            version stays in the history marked as superseded.
          </p>
        )}
      </Modal>
    </div>
  );
}
