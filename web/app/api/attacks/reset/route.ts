import { NextResponse } from "next/server";
import { ATTACKS_URL, demoDisabledResponse, isDemoEnabled, proxyJson } from "@/lib/proxy";

export async function POST() {
  if (!isDemoEnabled()) {
    return demoDisabledResponse();
  }
  const token = process.env.DEMO_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "DEMO_TOKEN not configured" }, { status: 500 });
  }
  return proxyJson(`${ATTACKS_URL}/demo/reset?confirm=true`, {
    method: "POST",
    token,
    timeoutMs: 15000,
  });
}
