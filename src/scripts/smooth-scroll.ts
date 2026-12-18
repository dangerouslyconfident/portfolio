/* Eased wheel scrolling and in-page links, for mouse and trackpad users only. */
import { finePointer, reduceMotion } from "./env";

if (!reduceMotion && finePointer) {
  const root = document.documentElement;
  root.style.scrollBehavior = "auto";
  let target = scrollY, current = target, lastSet = target, raf = 0, lastTime = 0;
  const maxScroll = () => root.scrollHeight - innerHeight;

  const step = (now: number) => {
    // Something else moved the page (scrollbar drag, keyboard): hand control back
    if (Math.abs(scrollY - lastSet) > 2) {
      target = current = scrollY;
      raf = 0;
      return;
    }
    const dt = Math.min(64, now - (lastTime || now - 16));
    lastTime = now;
    current += (target - current) * (1 - Math.exp(-dt / 110));
    if (Math.abs(target - current) < 0.5) current = target;
    scrollTo(0, current);
    lastSet = scrollY;
    raf = current === target ? 0 : requestAnimationFrame(step);
  };

  const scrollToY = (y: number) => {
    target = Math.max(0, Math.min(maxScroll(), y));
    if (!raf) {
      current = lastSet = scrollY;
      lastTime = 0;
      raf = requestAnimationFrame(step);
    }
  };

  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // pinch-zoom / sideways
      // Let inner scroll areas (like the terminal) scroll themselves until they hit an end
      const box = (e.target as Element | null)?.closest?.("[data-native-scroll]");
      if (box && box.scrollHeight > box.clientHeight) {
        const atTop = box.scrollTop <= 0;
        const atEnd = box.scrollTop + box.clientHeight >= box.scrollHeight - 1;
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atEnd)) return;
      }
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1;
      scrollToY((raf ? target : scrollY) + e.deltaY * unit);
    },
    { passive: false },
  );

  document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not(.skip)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href")!;
      const el = id === "#top" ? null : document.querySelector(id);
      if (id !== "#top" && !el) return;
      e.preventDefault();
      const y = el ? el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) : 0;
      scrollToY(y);
      history.replaceState(null, "", id);
    });
  });
}
