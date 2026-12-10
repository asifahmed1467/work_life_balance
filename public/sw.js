// Offline support for Unwind (plan.md 5.12). Registered in production builds only.
const CACHE = "unwind-v1";
const PAGES = ["/", "/sleep", "/sleep/sounds", "/sleep/schedule", "/journal", "/guide"];
const AUDIO = ["rain", "ocean", "forest", "brown-noise", "piano"].map((n) => `/audio/${n}.wav`);

// Cache each page together with the scripts, styles and fonts it names, so it can run offline.
async function precachePage(cache, path) {
  const response = await fetch(path);
  if (!response.ok) return;
  await cache.put(path, response.clone());
  const assets = new Set((await response.text()).match(/\/_next\/static\/[^"'\ )]+/g) ?? []);
  await Promise.allSettled([...assets].map((url) => cache.add(url)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      await Promise.allSettled([
        ...PAGES.map((path) => precachePage(cache, path)),
        ...AUDIO.map((url) => cache.add(url)),
      ]);
      await self.skipWaiting();
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function fetchAndStore(request) {
  const response = await fetch(request);
  if (response.status === 200) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Files that never change under the same name: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/audio/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(caches.match(request).then((hit) => hit ?? fetchAndStore(request)));
    return;
  }

  // Everything else: fresh when online, last saved copy when not.
  event.respondWith(
    fetchAndStore(request).catch(async () => {
      const hit = await caches.match(request);
      if (hit) return hit;
      if (request.mode === "navigate") return (await caches.match("/")) ?? Response.error();
      return Response.error();
    }),
  );
});
