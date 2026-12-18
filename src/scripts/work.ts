/*
  Selected work: resting the pointer on a project previews it in the card beside
  the list. Each card is pre-rendered at build time in a <template>; this only
  swaps them. The last project hovered stays in the card.
*/
import { pad2 } from "../lib/format";
import { setupFilter, swapIn } from "./filter";

const section = document.getElementById("work");
const list = section?.querySelector<HTMLElement>(".work");

if (section && list) {
  const items = [...list.querySelectorAll<HTMLElement>(".work__item")];
  const links = items.map((li) => li.querySelector<HTMLAnchorElement>(".work__link")!);
  const card = section.querySelector<HTMLElement>(".work-card__inner")!;
  const count = section.querySelector<HTMLElement>(".work__count")!;
  const cards = new Map(
    [...section.querySelectorAll<HTMLTemplateElement>("template[data-card]")].map((t) => [t.dataset.card!, t]),
  );
  // The first project is already in the card (rendered with the page)
  let shown: HTMLAnchorElement | undefined = links[0];
  let intent = 0;

  function show(link: HTMLAnchorElement | undefined) {
    if (!link || link === shown) return;
    const tpl = cards.get(link.dataset.slug!);
    if (!tpl) return;
    shown = link;
    links.forEach((l) => l.classList.toggle("is-current", l === link));
    card.replaceChildren(tpl.content.cloneNode(true));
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
