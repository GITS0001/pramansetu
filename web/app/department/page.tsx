"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import {
  BACKEND_UNAVAILABLE_TOOLTIP,
  BackendUnavailableBanner,
} from "@/components/BackendUnavailableBanner";
import { useLanguage } from "@/components/LanguageProvider";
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
import { DEPARTMENT_I18N } from "@/lib/i18nWorkspaces";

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
  type: "text" | "int";
}

const DEPT_FIELDS: Record<Dept, { recordType: string; fields: FieldSpec[] }> = {
  revenue: {
    recordType: "income_certificate",
    fields: [
      { key: "certificate_no", type: "text" },
      { key: "applicant_alias", type: "text" },
      { key: "annual_income_inr", type: "int" },
      { key: "district_code", type: "text" },
      { key: "financial_year", type: "text" },
    ],
  },
  land: {
    recordType: "land_extract",
    fields: [
      { key: "parcel_id", type: "text" },
      { key: "holder_alias", type: "text" },
      { key: "area_sq_m", type: "int" },
      { key: "taluka_code", type: "text" },
      { key: "land_class", type: "text" },
    ],
  },
  rti: {
    recordType: "rti_reply",
    fields: [
      { key: "application_no", type: "text" },
      { key: "requester_alias", type: "text" },
      { key: "public_authority", type: "text" },
      { key: "disclosed_pages", type: "int" },
      { key: "summary", type: "text" },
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

export default function DepartmentPage() {
  const { lang } = useLanguage();
  const c = DEPARTMENT_I18N[lang];
  const { pushToast } = useToast();
  const [dept, setDept] = useState<Dept>("revenue");
  const [formValues, setFormValues] = useState<Record<string, string>>(SAMPLE_VALUES.revenue);
  const [fieldErrorKeys, setFieldErrorKeys] = useState<Record<string, "empty" | "int">>({});
  const [records, setRecords] = useState<DeptRecord[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [issuedPkg, setIssuedPkg] = useState<Record<string, unknown> | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrFullscreen, setQrFullscreen] = useState(false);
  const [qrInfo, setQrInfo] = useState<{ payload: string; size_bytes: number; fits_in_qr: boolean } | null>(null);
  const [errorState, setErrorState] = useState<{ kind: "reach" | "issue" | "correct" | "revoke" } | null>(null);
  const backendDown = errorState?.kind === "reach";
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
      setErrorState(null);
    } catch {
      setErrorState({ kind: "reach" });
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
    const schema = DEPT_FIELDS[dept];
    const errs: Record<string, "empty" | "int"> = {};
    const out: Record<string, unknown> = { record_type: schema.recordType };

    for (const f of schema.fields) {
      const raw = (formValues[f.key] ?? "").trim();
      if (!raw) {
        errs[f.key] = "empty";
        continue;
      }
      if (f.type === "int") {
        if (!/^-?\d+$/.test(raw)) {
          errs[f.key] = "int";
          continue;
        }
        out[f.key] = Number.parseInt(raw, 10);
      } else {
        out[f.key] = raw;
      }
    }
    setFieldErrorKeys(errs);
    return Object.keys(errs).length === 0 ? out : null;
  }

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    const payload = validateAndBuildPayload();
    if (!payload) return;

    setBusy(true);
    setErrorState(null);
    try {
      const r = await fetch(`/api/departments/${dept}/records`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) {
        throw new Error("issue");
      }
      const pkg = (await r.json()) as Record<string, unknown>;
      const ref = String((pkg.entry as Record<string, unknown>).ref);
      await showProofAndQr(dept, ref, pkg);
      await loadRecords(dept);
      pushToast({
        tone: "success",
        title: c.toastIssuedTitle,
        description: `${c.toastRefPrefix} ${ref}`,
      });
    } catch {
      setErrorState({ kind: "issue" });
      pushToast({ tone: "error", title: c.toastIssuedFail });
    } finally {
      setBusy(false);
    }
  }

  async function executeConfirmedAction() {
    if (!confirmAction) return;
    const { kind, record: target } = confirmAction;
    setBusy(true);
    setErrorState(null);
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
        throw new Error(kind);
      }
      const pkg = (await r.json()) as Record<string, unknown>;
      await showProofAndQr(dept, target.ref, pkg);
      await loadRecords(dept);
      pushToast({
        tone: "success",
        title: kind === "correct" ? c.toastCorrectedTitle : c.toastRevokedTitle,
        description: c.toastUpdatedDesc(target.ref),
      });
    } catch {
      setErrorState({ kind });
      pushToast({ tone: "error", title: c.toastActionFail(kind) });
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

  const schema = DEPT_FIELDS[dept];
  const deptMeta = c.deptMeta[dept];
  const errorText =
    errorState?.kind === "reach"
      ? c.errReachDept
      : errorState?.kind === "issue"
        ? c.errIssue
        : errorState
          ? c.errAction(errorState.kind)
          : null;

  function statusLabel(status: string): string {
    if (status === "active") return c.statusLabels.active;
    if (status === "superseded") return c.statusLabels.superseded;
    if (status === "revoked") return c.statusLabels.revoked;
    return status;
  }

  return (
    <div className="space-y-6 ps-animate-in">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-secondary)]">
            <PenToolIcon size={14} />
            <span>{c.badge}</span>
          </div>
          <h1 className="font-serif-heading text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)]">
            {c.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-[1.6]">
            {c.subtitle}
          </p>
        </div>

        <Tabs
          ariaLabel={c.tabsAria}
          activeTab={dept}
          onChange={(next) => {
            setDept(next);
            setFormValues(SAMPLE_VALUES[next]);
            setFieldErrorKeys({});
            setIssuedPkg(null);
            setQrDataUrl(null);
            setQrInfo(null);
          }}
          tabs={[
            { id: "revenue", label: c.tabLabels.revenue },
            { id: "land", label: c.tabLabels.land },
            { id: "rti", label: c.tabLabels.rti },
          ]}
        />
      </div>

      {backendDown ? <BackendUnavailableBanner /> : null}
      {errorText && !backendDown ? (
        <Callout tone="warning" title={c.errTitle}>
          <div className="flex items-start gap-3">
            <AlertNoticeIllustration size={30} />
            <span>{errorText}</span>
          </div>
        </Callout>
      ) : null}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Guided form */}
        <Card as="section" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">{deptMeta.label}</h2>
            <Button
              variant="secondary"
              onClick={() => {
                setFormValues(SAMPLE_VALUES[dept]);
                setFieldErrorKeys({});
              }}
            >
              {c.sampleFill}
            </Button>
          </div>

          <form onSubmit={(e) => void handleIssue(e)} noValidate className="space-y-4">
            {schema.fields.map((field) => {
              const fieldCopy = deptMeta.fields[field.key];
              const errKey = fieldErrorKeys[field.key];
              const errMsg =
                errKey === "empty"
                  ? c.errEnterField(fieldCopy.label)
                  : errKey === "int"
                    ? c.errWholeNumber
                    : undefined;
              const inputId = `dept-field-${dept}-${field.key}`;
              const errId = `${inputId}-err`;
              return (
                <div key={field.key} className="space-y-1.5">
                  <label htmlFor={inputId} className="block text-sm font-semibold text-[var(--text-primary)]">
                    {fieldCopy.label}
                  </label>
                  <input
                    id={inputId}
                    type="text"
                    inputMode={field.type === "int" ? "numeric" : "text"}
                    value={formValues[field.key] ?? ""}
                    onChange={(e) =>
                      setFormValues((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={fieldCopy.placeholder}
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
              <Button
                type="submit"
                variant="primary"
                size="lg"
                disabled={backendDown}
                title={backendDown ? BACKEND_UNAVAILABLE_TOOLTIP : undefined}
                loading={busy}
                loadingText={c.issuingBtn}
              >
                {c.issueBtn}
              </Button>
            </div>
          </form>
        </Card>

        {/* Proof package & QR output */}
        <Card as="section" padding="none" className="p-4 sm:p-6 space-y-4 lg:sticky lg:top-24">
          <div className="pb-3 border-b border-[var(--border-subtle)]">
            <h2 className="font-serif-heading text-xl font-bold text-[var(--text-primary)]">
              {c.qrCardTitle}
            </h2>
          </div>
          {!issuedPkg ? (
            <EmptyState
              title={c.noProofTitle}
              description={c.noProofDesc}
            />
          ) : (
            <div className="space-y-4 ps-animate-in">
              <div className="rounded-[12px] border border-[var(--status-success-border)] bg-[var(--status-success-bg)] p-4 flex items-start gap-3 text-[var(--status-success-text)]">
                <SuccessCheckIllustration size={32} />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold text-base">{c.committedTitle}</p>
                  <p>
                    {c.committedReadyBefore}
                    <code className="font-mono font-semibold">
                      {String((issuedPkg.entry as Record<string, unknown>).ref)}
                    </code>
                    {c.committedReadyAfter}
                  </p>
                </div>
              </div>

              {qrInfo ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--text-secondary)]">
                  <span>
                    {c.qrSizePrefix} <strong className="text-[var(--text-primary)]">{qrInfo.size_bytes}</strong> {c.qrBytesSuffix}
                  </span>
                  <StatusPill tone={qrInfo.fits_in_qr ? "success" : "warning"}>
                    {qrInfo.fits_in_qr ? c.fitsQr : c.tooLargeQr}
                  </StatusPill>
                </div>
              ) : null}

              {qrDataUrl ? (
                <div className="flex flex-col items-center gap-3 p-1 sm:p-4 rounded-[14px] border border-[var(--border-subtle)] bg-[#FFFFFF]">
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
                    {c.makeFullscreen}
                  </button>
                </div>
              ) : null}

              <div className="flex flex-wrap gap-3">
                <Button variant="primary" onClick={downloadProofJson}>
                  <DownloadIcon size={18} />
                  <span>{c.downloadProof}</span>
                </Button>
                {qrInfo ? (
                  <CopyButton text={qrInfo.payload} label={c.copyText} copiedLabel={c.copiedPsp1} />
                ) : null}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Records table */}
      <section className="space-y-3.5 pt-2">
        <h2 className="font-serif-heading text-2xl font-bold text-[var(--text-primary)]">
          {c.issuedRecordsTitle(c.tabLabels[dept].toUpperCase())}
        </h2>
        {loadingList ? (
          <CardSkeleton lines={4} />
        ) : records.length === 0 ? (
          <EmptyState
            title={c.noRecordsTitle}
            description={c.noRecordsDesc}
          />
        ) : (
          <ResponsiveTable
            caption={c.tableCaption(c.tabLabels[dept])}
            rows={records}
            rowKey={(r) => `${r.ref}-${r.version}`}
            columns={[
              {
                key: "ref",
                header: c.cols.ref,
                render: (r) => <code className="font-mono text-xs sm:text-sm">{r.ref}</code>,
              },
              {
                key: "version",
                header: c.cols.version,
                render: (r) => <span className="font-medium">v{r.version}</span>,
              },
              {
                key: "status",
                header: c.cols.status,
                render: (r) => <StatusPill tone={statusTone(r.status)}>{statusLabel(r.status)}</StatusPill>,
              },
              {
                key: "index",
                header: c.cols.logIndex,
                render: (r) => <code className="font-mono">#{r.log_index}</code>,
              },
              {
                key: "actions",
                header: c.cols.actions,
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
                      {c.actions.package}
                    </Button>
                    <Button variant="ghost" onClick={() => setHistoryRef(r.ref)}>
                      {c.actions.history}
                    </Button>
                    {r.status === "active" ? (
                      <>
                        <Button
                          variant="secondary"
                          onClick={() => setConfirmAction({ kind: "correct", record: r })}
                        >
                          {c.actions.correct}
                        </Button>
                        <Button
                          variant="danger"
                          onClick={() => setConfirmAction({ kind: "revoke", record: r })}
                        >
                          {c.actions.revoke}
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

      {/* Fullscreen QR overlay */}
      {qrFullscreen && qrDataUrl ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={c.fullscreenAria}
          className="fixed inset-0 z-50 bg-white flex flex-col items-center justify-center p-6 gap-6 text-[#09090B]"
        >
          <p className="font-serif-heading text-xl font-bold text-[#09090B] text-center">
            {c.fullscreenTitle}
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
            <span>{c.closeFullscreen}</span>
          </button>
        </div>
      ) : null}

      {/* Version history drawer/modal */}
      <Modal
        open={Boolean(historyRef)}
        title={c.historyTitle(historyRef ?? "")}
        onClose={() => setHistoryRef(null)}
        footer={
          <Button variant="secondary" onClick={() => setHistoryRef(null)}>
            {c.close}
          </Button>
        }
      >
        <p className="text-sm text-[var(--text-muted)]">
          {c.historyDesc}
        </p>
        <ol className="relative ml-3 border-l-2 border-[var(--border-strong)] space-y-4 pt-1 pb-1">
          {historyVersions.map((v, idx) => {
            const eventKind =
              v.status === "revoked"
                ? c.eventKinds.revoked
                : v.version === 1
                  ? c.eventKinds.issued
                  : c.eventKinds.corrected;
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
                        {eventKind} · {c.logPrefix}{v.log_index}
                      </span>
                    </div>
                    <StatusPill tone={statusTone(v.status)}>{statusLabel(v.status)}</StatusPill>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {c.recordedAt(v.created_at)}
                    {idx > 0 ? c.linkedFrom(historyVersions[idx - 1].version) : c.initialEntry}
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
            ? c.confirmRevokeTitle
            : c.confirmCorrectTitle
        }
        onClose={() => setConfirmAction(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmAction(null)}>
              {c.cancel}
            </Button>
            <Button
              variant={confirmAction?.kind === "revoke" ? "danger" : "primary"}
              loading={busy}
              onClick={() => void executeConfirmedAction()}
            >
              {confirmAction?.kind === "revoke" ? c.confirmRevokeBtn : c.confirmCorrectBtn}
            </Button>
          </>
        }
      >
        {confirmAction?.kind === "revoke" ? (
          <p>
            {c.confirmRevokeBefore}
            <code className="font-mono font-semibold text-[var(--text-primary)]">{confirmAction.record.ref}</code>
            {c.confirmRevokeAfter}
          </p>
        ) : (
          <p>
            {c.confirmCorrectBefore((confirmAction?.record.version ?? 0) + 1)}
            <code className="font-mono font-semibold text-[var(--text-primary)]">{confirmAction?.record.ref}</code>
            {c.confirmCorrectAfter}
          </p>
        )}
      </Modal>
    </div>
  );
}
