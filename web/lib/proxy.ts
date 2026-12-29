/**
 * Server-side allowlisted proxy helpers.
 * Never forwards client Authorization headers or leaks stack traces.
 * Only MONITOR_TOKEN, DEMO_TOKEN, and DEMO_MODE are read from server env.
 */

import { NextResponse } from "next/server";

export const LOG_URL = (process.env.LOG_URL || "http://localhost:8001").replace(/\/$/, "");
export const DEPT_URL = (
  process.env.DEPT_URL ||
  process.env.DEPARTMENTS_URL ||
  "http://localhost:8002"
).replace(/\/$/, "");
export const MONITOR_URL = (process.env.MONITOR_URL || "http://localhost:8003").replace(/\/$/, "");
export const ATTACKS_URL = (process.env.ATTACKS_URL || "http://localhost:8004").replace(/\/$/, "");

export const VALID_DEPTS = new Set(["revenue", "land", "rti"]);
const REF_RE = /^[a-zA-Z0-9_-]{3,64}$/;

export function isValidDept(dept: string): boolean {
  return VALID_DEPTS.has(dept);
}

export function isValidRef(ref: string): boolean {
  return REF_RE.test(ref);
}

export function parseIntParam(raw: string | null, min: number, max: number): number | null {
  if (raw === null || raw === "") return null;
  const n = Number(raw);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

export function isDemoEnabled(): boolean {
  return process.env.DEMO_MODE === "true";
}

export function demoDisabledResponse() {
  return NextResponse.json(
    { disabled: true, message: "Demo attack mode is disabled (DEMO_MODE != true)" },
    { status: 403 },
  );
}

export async function proxyJson(
  url: string,
  options: { method?: "GET" | "POST"; body?: unknown; token?: string; timeoutMs?: number } = {},
): Promise<NextResponse> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (options.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }
  try {
    const resp = await fetch(url, {
      method: options.method || "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: AbortSignal.timeout(options.timeoutMs ?? 5000),
      cache: "no-store",
    });
    const text = await resp.text();
    let data: unknown = null;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { error: "Upstream returned non-JSON response" };
    }
    if (!resp.ok) {
      return NextResponse.json(
        typeof data === "object" && data !== null ? data : { error: "Upstream error" },
        { status: resp.status },
      );
    }
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Service unavailable" }, { status: 502 });
  }
}
