import { NextRequest, NextResponse } from "next/server";
import { parseLowercaseHex, verifyConsistency } from "@/lib/verify";

const LOG_URL = (process.env.LOG_URL || "http://localhost:8001").replace(/\/$/, "");
const REF_RE = /^[a-zA-Z0-9_-]{3,64}$/;
const HEX64_RE = /^[0-9a-f]{64}$/;

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const ref = searchParams.get("ref") || "";
  const cpSizeStr = searchParams.get("cp_size") || "";
  const cpRoot = searchParams.get("cp_root") || "";

  if (!REF_RE.test(ref)) {
    return NextResponse.json({ error: "Invalid ref" }, { status: 400 });
  }
  const cpSize = Number(cpSizeStr);
  if (!Number.isInteger(cpSize) || cpSize < 0) {
    return NextResponse.json({ error: "Invalid cp_size" }, { status: 400 });
  }
  if (!HEX64_RE.test(cpRoot)) {
    return NextResponse.json({ error: "Invalid cp_root" }, { status: 400 });
  }

  try {
    const [refResp, cpResp] = await Promise.all([
      fetch(`${LOG_URL}/log/refs/${encodeURIComponent(ref)}`, { signal: AbortSignal.timeout(5000) }),
      fetch(`${LOG_URL}/log/checkpoint`, { signal: AbortSignal.timeout(5000) }),
    ]);
    if (!refResp.ok || !cpResp.ok) {
      return NextResponse.json({ error: "Log service unavailable" }, { status: 502 });
    }
    const refData = (await refResp.json()) as { entries: Array<Record<string, unknown>> };
    const latestCp = (await cpResp.json()) as { size: number; root: string };

    let consistent: boolean | null = null;
    if (cpSize > 0 && latestCp.size >= cpSize) {
      if (latestCp.size === cpSize) {
        consistent = latestCp.root === cpRoot;
      } else {
        const conResp = await fetch(
          `${LOG_URL}/log/proof/consistency?first=${cpSize}&second=${latestCp.size}`,
          { signal: AbortSignal.timeout(5000) },
        );
        if (conResp.ok) {
          const conData = (await conResp.json()) as { proof: string[] };
          consistent = verifyConsistency(
            cpSize,
            latestCp.size,
            parseLowercaseHex(cpRoot, 32),
            parseLowercaseHex(latestCp.root, 32),
            conData.proof.map((p) => parseLowercaseHex(p, 32)),
          );
        } else {
          consistent = false;
        }
      }
    }

    return NextResponse.json({
      ref,
      entries: refData.entries,
      latest_checkpoint: latestCp,
      consistent,
    });
  } catch {
    return NextResponse.json({ error: "Online check failed" }, { status: 502 });
  }
}
