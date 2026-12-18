/* Filter tabs with a sliding indicator, and the swap-in animation shared by Work and Toolkit. */
import { EASE, fontsReady, reduceMotion } from "./env";

/**
 * Wires a `.tabs` strip to a list of items carrying `data-cats`. Clicking a tab
 * hides the items outside that category and FLIP-animates the rest into place.
 */
export function setupFilter(
  tabsEl: HTMLElement,
  items: HTMLElement[],
  onFilter: (visible: HTMLElement[], cat: string) => void,
): void {
  const tabs = [...tabsEl.querySelectorAll<HTMLButtonElement>(".tabs__tab")];
  const indicator = tabsEl.querySelector<HTMLElement>(".tabs__indicator")!;
  const active = () => tabs.find((t) => t.getAttribute("aria-pressed") === "true") ?? tabs[0]!;

  // Fade the edges when the tab strip scrolls sideways (small screens)
  const edges = () => {
    const max = tabsEl.scrollWidth - tabsEl.clientWidth;
    tabsEl.classList.toggle("more-left", tabsEl.scrollLeft > 4);
    tabsEl.classList.toggle("more-right", max > 4 && tabsEl.scrollLeft < max - 4);
  };
  tabsEl.addEventListener("scroll", edges, { passive: true });
  addEventListener("resize", edges);
  requestAnimationFrame(edges);

  const moveIndicator = (tab: HTMLElement, instant = false) => {
    indicator.style.transition = instant ? "none" : "";
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform = `translateX(${tab.offsetLeft}px)`;
  };

  const run = (tab: HTMLButtonElement) => {
    const cat = tab.dataset.filter ?? "all";
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    moveIndicator(tab);
    if (tabsEl.scrollWidth > tabsEl.clientWidth) {
      tabsEl.scrollTo({ left: tab.offsetLeft - 16, behavior: reduceMotion ? "auto" : "smooth" });
    }

    // FLIP: note positions, filter, then animate each item from its old spot
    const before = new Map(items.map((el) => [el, el.hidden ? null : el.getBoundingClientRect()]));
    items.forEach((el) => (el.hidden = cat !== "all" && !(el.dataset.cats ?? "").split(" ").includes(cat)));
    const visible = items.filter((el) => !el.hidden);

    if (!reduceMotion) {
      visible.forEach((el, i) => {
        const a = before.get(el);
        const b = el.getBoundingClientRect();
        if (a) {
          const dx = a.left - b.left;
          const dy = a.top - b.top;
          if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 550, easing: EASE });
        } else {
          el.animate([{ opacity: 0, transform: "translateY(12px) scale(0.96)" }, { opacity: 1, transform: "none" }], {
            duration: 450,
            delay: i * 35,
            easing: EASE,
            fill: "backwards",
          });
        }
      });
    }
    onFilter(visible, cat);
  };

  tabs.forEach((tab) => tab.addEventListener("click", () => run(tab)));
  const place = () => moveIndicator(active(), true);
  place();
  fontsReady().then(place);
  addEventListener("resize", place);
}

/**
 * Fade + slide new content in. Opacity and a small slide only: animating blur or
 * scale on text makes Chrome re-rasterise glyphs when it ends, which can leave
 * letters looking skewed.
 */
export function swapIn(el: HTMLElement): void {
  if (reduceMotion) return;
  el.getAnimations().forEach((an) => an.cancel());
  el.animate([{ opacity: 0, transform: "translate3d(0, 8px, 0)" }, { opacity: 1, transform: "translate3d(0, 0, 0)" }], {
    duration: 380,
    easing: EASE,
  });
}
