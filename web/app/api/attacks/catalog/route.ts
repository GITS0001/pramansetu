import { ATTACKS_URL, demoDisabledResponse, isDemoEnabled, proxyJson } from "@/lib/proxy";

export async function GET() {
  if (!isDemoEnabled()) {
    return demoDisabledResponse();
  }
  return proxyJson(`${ATTACKS_URL}/attacks/catalog`);
}
