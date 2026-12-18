import { NextRequest, NextResponse } from "next/server";
import { DEPT_URL, isValidDept, isValidRef, proxyJson } from "@/lib/proxy";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ dept: string; ref: string }> },
) {
  const { dept, ref } = await ctx.params;
  if (!isValidDept(dept) || !isValidRef(ref)) {
    return NextResponse.json({ error: "Invalid department or ref" }, { status: 400 });
  }
  return proxyJson(`${DEPT_URL}/departments/${dept}/records/${encodeURIComponent(ref)}/qr-payload`);
}
