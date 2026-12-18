import { NextRequest, NextResponse } from "next/server";
import { DEPT_URL, isValidDept, isValidRef, proxyJson } from "@/lib/proxy";

export async function POST(
  req: NextRequest,
  ctx: { params: Promise<{ dept: string; ref: string }> },
) {
  const { dept, ref } = await ctx.params;
  if (!isValidDept(dept) || !isValidRef(ref)) {
    return NextResponse.json({ error: "Invalid department or ref" }, { status: 400 });
  }
  let body: unknown = { reason: "revoked" };
  try {
    body = await req.json();
  } catch {
    // optional body
  }
  return proxyJson(`${DEPT_URL}/departments/${dept}/records/${encodeURIComponent(ref)}/revoke`, {
    method: "POST",
    body,
  });
}
