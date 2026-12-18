import { NextResponse } from "next/server";
import { LOG_URL, MONITOR_URL } from "@/lib/proxy";

export async function GET() {
  try {
    const [cpResp, entriesResp, keysResp, statsResp] = await Promise.all([
      fetch(`${LOG_URL}/log/checkpoint`, { signal: AbortSignal.timeout(5000), cache: "no-store" }),
      fetch(`${LOG_URL}/log/entries?start=0`, { signal: AbortSignal.timeout(5000), cache: "no-store" }),
      fetch(`${LOG_URL}/log/keys`, { signal: AbortSignal.timeout(5000), cache: "no-store" }),
      fetch(`${MONITOR_URL}/monitor/stats`, { signal: AbortSignal.timeout(5000), cache: "no-store" }).catch(() => null),
    ]);

    if (!cpResp.ok || !entriesResp.ok || !keysResp.ok) {
      return NextResponse.json({ error: "Log service unavailable" }, { status: 502 });
    }

    const checkpoint = await cpResp.json();
    const rawEntries = (await entriesResp.json()) as Array<{
      index: number;
      leaf_hash: string;
      entry: Record<string, unknown>;
    }>;
    const keysData = await keysResp.json();
    const monitorStats = statsResp && statsResp.ok ? await statsResp.json() : null;

    // Privacy-safe projection: commitment prefix + metadata only, never records or salts
    const entries = rawEntries.map((item) => ({
      index: item.index,
      leaf_hash_prefix: item.leaf_hash.slice(0, 16),
      commitment_prefix: String(item.entry.commitment || "").slice(0, 16),
      dept: item.entry.dept,
      kind: item.entry.kind,
      version: item.entry.version,
      ref: item.entry.ref,
      claimed_date: item.entry.claimed_date,
      log_time: item.entry.log_time,
    }));

    return NextResponse.json({
      checkpoint,
      entries,
      keys: keysData,
      monitor_stats: monitorStats,
    });
  } catch {
    return NextResponse.json({ error: "Failed to load explorer overview" }, { status: 502 });
  }
}
