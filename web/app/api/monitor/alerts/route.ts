import { NextRequest, NextResponse } from "next/server";
import { MONITOR_URL, parseIntParam, proxyJson } from "@/lib/proxy";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const kind = searchParams.get("kind");
  const limit = parseIntParam(searchParams.get("limit"), 1, 500) ?? 100;

  const qs = new URLSearchParams({ limit: String(limit) });
  if (status === "open" || status === "acknowledged") qs.set("status", status);
  if (kind && /^[A-Z_]{3,40}$/.test(kind)) qs.set("kind", kind);

  const resp = await proxyJson(`${MONITOR_URL}/monitor/alerts?${qs.toString()}`);
  if (resp.status !== 200) return resp;

  // Ensure no raw record or salt fields are ever forwarded in alert details
  const data = (await resp.json()) as { alerts?: Array<Record<string, unknown>> };
  const sanitized = (data.alerts || []).map((a) => {
    const details = (a.details || {}) as Record<string, unknown>;
    const cleanDetails: Record<string, unknown> = {
      observed: details.observed,
      expected_vs_observed: details.expected_vs_observed,
      failed_check: details.failed_check,
      relevant_checkpoint: details.relevant_checkpoint,
      previous_trusted_checkpoint: details.previous_trusted_checkpoint,
      recommended_next_step: details.recommended_next_step,
      reason: details.reason,
      source: details.source,
      conflicting_heads: details.conflicting_heads,
    };
    return { ...a, details: cleanDetails };
  });
  return NextResponse.json({ alerts: sanitized });
}
