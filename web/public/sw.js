const CACHE_NAME = "pramansetu-verify-v21";
const PRECACHE_URLS = ["/", "/verify", "/trust.json"];

/**
 * Extract /_next/static/* JS and CSS asset URLs from an HTML response so that
 * /verify hydrates completely offline after a single online visit.
 */
function extractNextStaticUrls(html) {
  const urls = new Set();
  const re = /(?:src|href)=["'](\/_next\/static\/[^"']+)["']/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    urls.add(m[1]);
  }
  return Array.from(urls);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then(async (cache) => {
        // Cache each entry independently so a missing optional /trust.json (404) never aborts /verify precaching.
        await Promise.allSettled(PRECACHE_URLS.map((u) => cache.add(u)));
        try {
          const verifyResp = await cache.match("/verify");
          if (verifyResp) {
            const html = await verifyResp.text();
            const staticAssets = extractNextStaticUrls(html);
            if (staticAssets.length > 0) {
              await Promise.allSettled(staticAssets.map((u) => cache.add(u)));
            }
          }
        } catch {
          // Best-effort static chunk precaching
        }
      }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return;

  // NETWORK-FIRST with cache fallback for /trust.json (never serve a stale bundle when online)
  if (url.pathname === "/trust.json") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req)),
    );
    return;
  }

  // CACHE-FIRST for immutable content-hashed /_next/static/* assets
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      caches.match(req).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      }),
    );
    return;
  }

  // Default (including "/" and "/verify" HTML): network-first with cache fallback for offline support
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req)),
  );
});
