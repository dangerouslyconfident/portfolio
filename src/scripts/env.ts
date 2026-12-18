/** Facts about the visitor's device and preferences, read once. */
export const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A real mouse or trackpad (hover effects make sense) */
export const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Fingers: no hover, bigger targets */
export const coarsePointer = matchMedia("(pointer: coarse)").matches;

export const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Resolves once the given font face (or all fonts) can be measured and drawn. */
export const fontsReady = (face?: string): Promise<unknown> =>
  !document.fonts ? Promise.resolve() : face ? document.fonts.load(face).then(() => document.fonts.ready) : document.fonts.ready;

/** Reads the current theme's colours from the CSS custom properties. */
export const themeColor = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Runs `fn` whenever the theme switches (toggle or OS setting). */
export function onThemeChange(fn: () => void): void {
  new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", fn);
}

/** Calls `fn` once the element first scrolls into view. */
export function onceVisible(el: Element, fn: () => void, options?: IntersectionObserverInit): void {
  const io = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return;
    io.disconnect();
    fn();
  }, options);
  io.observe(el);
}

/** Debounced resize listener. */
export function onResize(fn: () => void, wait = 200): void {
  let t = 0;
  addEventListener("resize", () => {
    clearTimeout(t);
    t = window.setTimeout(fn, wait);
  });
}
