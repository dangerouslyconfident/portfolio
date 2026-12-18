/* Headings marked [data-split] type themselves in letter by letter when they scroll into view. */
import { onceVisible, reduceMotion } from "./env";

document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
  if (reduceMotion) return el.classList.add("is-split", "is-in");

  // Screen readers get the plain sentence; the animated letters are hidden from them
  const label = (el.textContent ?? "").replace(/\s+/g, " ").trim();
  const visual = document.createElement("span");
  visual.setAttribute("aria-hidden", "true");
  visual.append(...el.childNodes);

  let i = 0;
  const walk = (node: Node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return walk(child);
      if (child.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      (child.textContent ?? "").split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(" ");
        const word = document.createElement("span");
        word.className = "split-word";
        for (const ch of part) {
          const c = document.createElement("span");
          c.className = "split-char";
          c.textContent = ch;
          c.style.setProperty("--i", String(i++));
          word.append(c);
        }
        frag.append(word);
      });
      (child as ChildNode).replaceWith(frag);
    });
  };
  walk(visual);

  const sr = document.createElement("span");
  sr.className = "sr-only";
  sr.textContent = label;
  el.append(sr, visual);
  el.classList.add("is-split");

  onceVisible(el, () => el.classList.add("is-in"), { rootMargin: "0px 0px -10% 0px" });
});
