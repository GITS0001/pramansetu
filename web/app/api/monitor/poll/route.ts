import { NextResponse } from "next/server";
import { MONITOR_URL, proxyJson } from "@/lib/proxy";

export async function POST() {
  const token = process.env.MONITOR_TOKEN;
  if (!token) {
    return NextResponse.json({ error: "MONITOR_TOKEN not configured on web server" }, { status: 500 });
  }
  return proxyJson(`${MONITOR_URL}/monitor/poll`, { method: "POST", token });
}
