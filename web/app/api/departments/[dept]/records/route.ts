import { NextRequest, NextResponse } from "next/server";
import { DEPT_URL, isValidDept, proxyJson } from "@/lib/proxy";

export async function GET(_req: NextRequest, ctx: { params: Promise<{ dept: string }> }) {
  const { dept } = await ctx.params;
  if (!isValidDept(dept)) {
    return NextResponse.json({ error: "Invalid department" }, { status: 400 });
  }
  return proxyJson(`${DEPT_URL}/departments/${dept}/records`);
}

export async function POST(req: NextRequest, ctx: { params: Promise<{ dept: string }> }) {
  const { dept } = await ctx.params;
  if (!isValidDept(dept)) {
    return NextResponse.json({ error: "Invalid department" }, { status: 400 });
  }
  try {
    const body = await req.json();
    return proxyJson(`${DEPT_URL}/departments/${dept}/records`, { method: "POST", body });
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }
}
