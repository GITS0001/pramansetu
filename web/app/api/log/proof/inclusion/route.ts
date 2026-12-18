import { NextRequest, NextResponse } from "next/server";
import { LOG_URL, parseIntParam, proxyJson } from "@/lib/proxy";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const index = parseIntParam(searchParams.get("index"), 0, 10_000_000);
  const treeSize = parseIntParam(searchParams.get("tree_size"), 1, 10_000_000);
  if (index === null || treeSize === null || index >= treeSize) {
    return NextResponse.json({ error: "Invalid index or tree_size" }, { status: 400 });
  }
  return proxyJson(`${LOG_URL}/log/proof/inclusion?index=${index}&tree_size=${treeSize}`);
}
