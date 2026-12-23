/*
  Selected work: resting the pointer on a project previews it in the card beside
  the list. Each card is pre-rendered at build time in a <template>; this only
  swaps them. The last project hovered stays in the card.

  The cards are created shortly before the section scrolls into view and then kept,
  so every screenshot is already loaded when its project is hovered.
*/
import { pad2 } from "../lib/format";
import { onceVisible } from "./env";
import { setupFilter, swapIn } from "./filter";

const section = document.getElementById("work");
const list = section?.querySelector<HTMLElement>(".work");

if (section && list) {
  const items = [...list.querySelectorAll<HTMLElement>(".work__item")];
  const links = items.map((li) => li.querySelector<HTMLAnchorElement>(".work__link")!);
  const card = section.querySelector<HTMLElement>(".work-card__inner")!;
  const count = section.querySelector<HTMLElement>(".work__count")!;
  const templates = new Map(
    [...section.querySelectorAll<HTMLTemplateElement>("template[data-card]")].map((t) => [t.dataset.card!, t]),
  );
  // The first project is already in the card (rendered with the page)
  let shown: HTMLAnchorElement | undefined = links[0];
  const cards = new Map<string, Element>([[shown?.dataset.slug ?? "", card.firstElementChild!]]);
  let intent = 0;

  // importNode, unlike cloneNode, makes the copy part of this page, which starts its image loading
  function cardFor(slug: string): Element | undefined {
    const tpl = templates.get(slug);
    if (!cards.has(slug) && tpl) cards.set(slug, document.importNode(tpl.content, true).firstElementChild!);
    return cards.get(slug);
  }
  // Phones don't show the card, so they don't load its screenshots either
  if (matchMedia("(min-width: 761px)").matches) {
    onceVisible(section, () => links.forEach((l) => cardFor(l.dataset.slug!)), { rootMargin: "100% 0px" });
  }

  function show(link: HTMLAnchorElement | undefined) {
    if (!link || link === shown) return;
    const next = cardFor(link.dataset.slug!);
    if (!next) return;
    shown = link;
    links.forEach((l) => l.classList.toggle("is-current", l === link));
    card.replaceChildren(next);
    swapIn(card);
  }

  links.forEach((link) => link.addEventListener("focus", () => show(link)));

  // Hover intent: a row takes over the card only once the pointer comes to rest on it,
  // so sweeping across other rows on the way to the card never swaps it.
  list.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    clearTimeout(intent);
    const link = (e.target as Element).closest<HTMLAnchorElement>(".work__link");
    if (link && link !== shown) intent = window.setTimeout(() => show(link), 80);
  });
  list.addEventListener("pointerleave", () => clearTimeout(intent));
  // No reset on pointerleave: the last project hovered stays in the card

  const total = items.length;
  setupFilter(section.querySelector(".tabs")!, items, (visible, cat) => {
    count.textContent = cat === "all" ? `${pad2(visible.length)} projects` : `${pad2(visible.length)} / ${pad2(total)}`;
    show(visible[0]?.querySelector<HTMLAnchorElement>(".work__link") ?? undefined);
  });
}
