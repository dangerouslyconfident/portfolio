/* Hero eyebrow: "Open to …" cycles through its words with a rolling slide. */
import { reduceMotion } from "./env";

const rotator = document.querySelector<HTMLElement>(".rotator");

if (rotator && !reduceMotion) {
  const words = (rotator.dataset.words ?? "").split("|");
  const make = (text: string) => {
    const s = document.createElement("span");
    s.textContent = text;
    return s;
  };
  let index = 0;
  let current = make(words[0] ?? "");
  rotator.replaceChildren(current);

  setInterval(() => {
    if (document.hidden) return;
    index = (index + 1) % words.length;
    const next = make(words[index]!);
    next.classList.add("is-enter");
    rotator.style.width = `${current.offsetWidth}px`;
    rotator.append(next);
    const width = next.offsetWidth; // forces layout so the enter state applies
    requestAnimationFrame(() => {
      rotator.style.width = `${width}px`;
      next.classList.remove("is-enter");
      current.classList.add("is-out");
      const old = current;
      setTimeout(() => old.remove(), 700);
      current = next;
    });
  }, 2600);
}
