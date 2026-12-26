const CACHE = "krikbuzz-v1";

// save the app files on install, so offline works after the first visit
async function saveApp() {
  const cache = await caches.open(CACHE);
  const html = await (await fetch("/")).text();
  const assets = html.match(/\/assets\/[^"]+/g) || [];
  await cache.addAll([
    "/",
    "/favicon.svg",
    "/batter.png",
    "/manifest.webmanifest",
    ...assets,
  ]);
}

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(saveApp());
});

self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// network first, saved copy only when the network fails
self.addEventListener("fetch", (e) => {
  const { request } = e;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== location.origin ||
    url.pathname.startsWith("/api")
  )
    return;

  e.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(request, copy));
        }
        return res;
      })
      .catch(
        async () =>
          (await caches.match(request, { ignoreVary: true })) ||
          Response.error(),
      ),
  );
});
