/* Fade + rise elements in as they scroll into view; siblings entering together are staggered. */
import { reduceMotion } from "./env";

const reveals = [...document.querySelectorAll<HTMLElement>(".reveal")];

reveals.forEach((el) => {
  const siblings = [...(el.parentElement?.children ?? [])].filter((c) => c.classList.contains("reveal"));
  el.style.setProperty("--delay", `${siblings.indexOf(el) * 0.08}s`);
});

if ("IntersectionObserver" in window && !reduceMotion) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -8% 0px" },
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-in"));
}
