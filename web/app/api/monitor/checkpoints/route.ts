import { MONITOR_URL, proxyJson } from "@/lib/proxy";

export async function GET() {
  return proxyJson(`${MONITOR_URL}/monitor/checkpoints?limit=50`);
}
