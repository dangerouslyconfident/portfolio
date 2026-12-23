/*
  Keeps the site's built files (fonts, scripts, images) on the visitor's device.
  Their names contain a hash of their contents, so a saved copy can never be out of
  date: a changed file gets a new name. Pages themselves are never saved, so a
  deploy shows up straight away.

  To retire this worker, replace this file with one that deletes the cache and
  calls self.registration.unregister(). Just deleting it leaves it running for
  people who have already visited.
*/
const CACHE = "assets";
const MAX_FILES = 200; // the oldest go first; the whole site is well under this

self.addEventListener("install", (event) => {
  // Where supported, page loads skip this worker entirely instead of waiting for it to start
  event.addRoutes?.([{ condition: { requestMode: "navigate" }, source: "network" }]);
  self.skipWaiting();
});

self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.pathname.includes("/_astro/")) return;
  if (request.headers.has("range")) return; // video is streamed in pieces, leave it to the browser
  event.respondWith(fromCache(event, request));
});

async function fromCache(event, request) {
  let cache, saved;
  try {
    cache = await caches.open(CACHE);
    saved = await cache.match(request.url);
  } catch {
    // Storage is full, blocked or damaged: carry on as if this worker weren't here
  }
  if (saved) return saved;
  const response = await fetch(request);
  if (cache && response.status === 200) event.waitUntil(save(cache, request.url, response.clone()).catch(() => {}));
  return response;
}

async function save(cache, url, response) {
  await cache.put(url, response);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_FILES)).map((key) => cache.delete(key)));
}
