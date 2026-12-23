/*
  Pages start loading while the pointer rests on their link, so by the time of the
  click they're already here: the page itself, and the screenshot at the top of it
  for links that carry one in data-cover.

  Speculation rules could go further and draw the page in the background, but Chrome
  then cancels the page transition (see transitions.css), so this only fetches.
*/
import { COVER } from "../lib/cover";
import { url } from "../lib/paths";

const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

if (!saveData) {
  const done = new Set([location.pathname]);
  let timer = 0;

  const load = (link: HTMLAnchorElement) => {
    if (done.has(link.pathname)) return;
    done.add(link.pathname);
    fetch(link.pathname, { priority: "low" }).catch(() => done.delete(link.pathname));
    if (link.dataset.cover) {
      const img = new Image();
      img.sizes = COVER.sizes; // before srcset, or the browser picks a file for a full-width image
      img.srcset = link.dataset.cover;
    }
  };
  const internal = (target: EventTarget | null) => {
    const link = (target as Element | null)?.closest?.<HTMLAnchorElement>("a[href]");
    if (!link || link.origin !== location.origin) return null;
    return link.pathname === url() || link.pathname.startsWith(url("projects/")) ? link : null;
  };

  document.addEventListener("pointerover", (e) => {
    clearTimeout(timer);
    const link = internal(e.target);
    if (link) timer = window.setTimeout(load, 80, link);
  });
  // A finger gives no warning, but its page can start loading before it lifts
  document.addEventListener("pointerdown", (e) => {
    const link = internal(e.target);
    if (link) load(link);
  });
  document.addEventListener("focusin", (e) => {
    const link = internal(e.target);
    if (link) load(link);
  });
}
