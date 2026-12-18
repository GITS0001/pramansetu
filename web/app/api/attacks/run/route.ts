import { NextRequest, NextResponse } from "next/server";
import {
  ATTACKS_URL,
  demoDisabledResponse,
  isDemoEnabled,
  isValidDept,
  isValidRef,
  proxyJson,
} from "@/lib/proxy";

const ALLOWED_ATTACK_PATHS = new Set([
  "tamper",
  "delete",
  "rollback",
  "backdate",
  "log-rewrite",
  "log-shrink",
  "split-view",
  "forge-issuer",
  "compromised-key",
]);

export async function POST(req: NextRequest) {
  if (!isDemoEnabled()) {
    return demoDisabledResponse();
  }
  const token = process.env.DEMO_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "DEMO_TOKEN not configured on web server" }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const attack = String(body.attack || "");
  if (!ALLOWED_ATTACK_PATHS.has(attack)) {
    return NextResponse.json({ error: "Attack not in allowlist" }, { status: 400 });
  }

  const payload = (body.payload || {}) as Record<string, unknown>;
  if ("dept" in payload && !isValidDept(String(payload.dept))) {
    return NextResponse.json({ error: "Invalid dept" }, { status: 400 });
  }
  if ("ref" in payload && !isValidRef(String(payload.ref))) {
    return NextResponse.json({ error: "Invalid ref" }, { status: 400 });
  }
  if (attack === "log-rewrite") {
    const idx = Number(payload.index);
    if (!Number.isInteger(idx) || idx < 0 || idx > 10_000_000) {
      return NextResponse.json({ error: "Invalid index" }, { status: 400 });
    }
  }
  if (attack === "forge-issuer" && payload.mode !== "blocked" && payload.mode !== "colluding-log") {
    return NextResponse.json({ error: "Invalid forge-issuer mode" }, { status: 400 });
  }

  return proxyJson(`${ATTACKS_URL}/attacks/${attack}`, {
    method: "POST",
    body: payload,
    token,
    timeoutMs: 10000,
  });
}
