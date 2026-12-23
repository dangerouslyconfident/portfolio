/*
  GitHub Pages lets browsers keep files for only 10 minutes, so a returning visitor
  waits for every font, script and image to be checked again. public/sw.js keeps
  them on the device instead. On the first visit, also save what this page has
  already loaded. Skipped on localhost, where it would outlive the preview server.
*/
import { url } from "../lib/paths";

if (import.meta.env.PROD && "serviceWorker" in navigator && location.hostname !== "localhost") {
  const start = async () => {
    const first = !navigator.serviceWorker.controller;
    await navigator.serviceWorker.register(url("sw.js"));
    if (!first) return;
    const cache = await caches.open("assets");
    const loaded = performance.getEntriesByType("resource").map((r) => r.name);
    await cache.addAll([...new Set(loaded)].filter((u) => u.startsWith(location.origin + url("_astro/")) && !u.endsWith(".mp4")));
  };
  // Never worth an error: without it, the site just loads the usual way
  const run = () => start().catch(() => {});
  if (document.readyState === "complete") run();
  else addEventListener("load", run);
}
