import { NextRequest, NextResponse } from "next/server";
import {
  ATTACKS_URL,
  demoDisabledResponse,
  isDemoEnabled,
  isValidDept,
  isValidRef,
  proxyJson,
} from "@/lib/proxy";

export async function GET(req: NextRequest) {
  if (!isDemoEnabled()) {
    return demoDisabledResponse();
  }
  const token = process.env.DEMO_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "DEMO_TOKEN not configured" }, { status: 500 });
  }
  const { searchParams } = new URL(req.url);
  const dept = searchParams.get("dept") || "";
  const ref = searchParams.get("ref") || "";
  if (!isValidDept(dept) || !isValidRef(ref)) {
    return NextResponse.json({ error: "Invalid dept or ref" }, { status: 400 });
  }
  return proxyJson(`${ATTACKS_URL}/demo/compare/${dept}/${encodeURIComponent(ref)}`, { token });
}
