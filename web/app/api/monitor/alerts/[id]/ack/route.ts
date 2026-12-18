import { NextRequest, NextResponse } from "next/server";
import { MONITOR_URL, parseIntParam, proxyJson } from "@/lib/proxy";

export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const alertId = parseIntParam(id, 1, 10_000_000);
  if (alertId === null) {
    return NextResponse.json({ error: "Invalid alert id" }, { status: 400 });
  }
  return proxyJson(`${MONITOR_URL}/monitor/alerts/${alertId}/ack`, { method: "POST" });
}
