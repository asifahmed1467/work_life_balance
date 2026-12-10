// Offline support for Unwind (plan.md 5.12). Registered in production builds only.
// The page registers "sw.js?v=<build id>", so each deploy gets its own cache.
const CACHE = `unwind-${new URL(self.location.href).searchParams.get("v") ?? "dev"}`;
const PAGES = ["/", "/sleep", "/sleep/sounds", "/sleep/schedule", "/journal", "/guide", "/more", "/balance", "/nutrition", "/challenges", "/learn", "/learn/reels-and-sleep", "/learn/blue-light", "/learn/how-much-sleep", "/learn/night-anxiety", "/learn/cha-and-coffee", "/onboarding", "/profile", "/about", "/privacy", "/disclaimer"];
const AUDIO = ["rain", "ocean", "forest", "brown-noise", "piano", "fan", "monsoon"].map((n) => `/audio/${n}.wav`);

// Cache each page together with the scripts, styles and fonts it names, so it can run offline.
async function precachePage(cache, path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not cache ${path}`);
  await cache.put(path, response.clone());
  const assets = new Set((await response.text()).match(/\/_next\/static\/[^"'\ )]+/g) ?? []);
  await Promise.allSettled([...assets].map((url) => cache.add(url)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(async (cache) => {
      // Any failure here fails the install, so the browser tries again next visit.
      await Promise.all([...PAGES.map((path) => precachePage(cache, path)), cache.addAll(AUDIO)]);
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
    const copy = response.clone();
    // A full disk must not throw away a good response.
    await caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {});
  }
  return response;
}

// Code loaded before this worker took control (such as the sound player) is saved on request.
self.addEventListener("message", (event) => {
  const urls = event.data?.cache;
  if (!Array.isArray(urls)) return;
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.allSettled(
        urls
          .filter((url) => new URL(url, self.location.origin).pathname.startsWith("/_next/static/"))
          .map(async (url) => (await cache.match(url)) ?? cache.add(url)),
      ),
    ),
  );
});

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
      // An unsaved page goes home, rather than showing home under the wrong address.
      if (request.mode === "navigate" && url.pathname !== "/") return Response.redirect("/");
      return Response.error();
    }),
  );
});

// Tapping a reminder or timer notification brings Unwind back.
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(([client]) => (client ? client.focus() : self.clients.openWindow(event.notification.data?.url ?? "/"))),
  );
});
