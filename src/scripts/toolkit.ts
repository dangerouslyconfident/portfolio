/*
  Toolkit: pick a tool to inspect it in the CRT readout. Counts, labels and each
  tool's project list are rendered at build time; this only switches between them.
  Selection changes on a deliberate click, tap or arrow key, never on hover, so
  moving the mouse across other rows can't swap the readout by accident.
*/
import { pad2 } from "../lib/format";
import { coarsePointer, reduceMotion } from "./env";

const section = document.querySelector<HTMLElement>(".skills");
const readout = section?.querySelector<HTMLElement>(".readout");

if (section && readout) {
  const tools = [...section.querySelectorAll<HTMLButtonElement>(".tool")];
  const $ = (sel: string) => readout.querySelector<HTMLElement>(sel)!;
  const el = {
    path: $(".readout__path"),
    cat: $(".readout__cat"),
    idx: $(".readout__idx"),
    name: $(".readout__name"),
    note: $(".readout__note"),
    bars: $(".readout__bars"),
    n: $(".readout__signal-n"),
    projects: $(".readout__projects"),
  };
  const lists = [...readout.querySelectorAll<HTMLTemplateElement>("template[data-tool]")];
  const maxBars = 5;

  let shown: HTMLButtonElement | null = null;
  let typing = 0;

  const type = (node: HTMLElement, text: string) => {
    clearInterval(typing);
    if (reduceMotion) return void (node.textContent = text);
    let i = 0;
    node.textContent = "";
    node.classList.add("is-typing");
    typing = window.setInterval(() => {
      i += 2;
      node.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(typing);
        node.classList.remove("is-typing");
      }
    }, 14);
  };

  const show = (tool: HTMLButtonElement | undefined) => {
    if (!tool || tool === shown) return;
    shown = tool;
    tools.forEach((t) => {
      t.classList.toggle("is-active", t === tool);
      t.setAttribute("aria-pressed", String(t === tool));
    });

    const i = tools.indexOf(tool);
    const total = Number(tool.dataset.total) || 0;
    el.path.textContent = `readout://toolkit/${tool.dataset.slug}`;
    el.cat.textContent = tool.closest<HTMLElement>(".module")?.dataset.label ?? "";
    el.idx.textContent = `${pad2(i + 1)} / ${pad2(tools.length)}`;
    el.name.textContent = tool.querySelector(".tool__name")?.textContent ?? "";
    el.bars.innerHTML = Array.from({ length: maxBars }, (_, b) => `<i class="${b < total ? "on" : ""}"></i>`).join("");
    el.n.textContent = pad2(total);
    const list = lists[i];
    if (list) el.projects.replaceChildren(list.content.cloneNode(true));
    type(el.note, tool.dataset.note ?? "");
    readout.classList.remove("is-flash");
    void readout.offsetWidth; // restart the flash animation
    readout.classList.add("is-flash");
  };

  tools.forEach((tool, i) => {
    tool.addEventListener("click", () => show(tool));
    tool.addEventListener("keydown", (e) => {
      const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
      if (e.key !== "Home" && e.key !== "End" && !step) return;
      e.preventDefault();
      const next =
        e.key === "Home" ? tools[0] : e.key === "End" ? tools.at(-1) : tools[(i + step! + tools.length) % tools.length];
      next?.focus();
      show(next);
    });
  });

  const hint = readout.querySelector(".readout__hint");
  if (hint) hint.textContent = coarsePointer ? "Tap any tool to inspect it" : "Click a tool to inspect it · ↑ ↓ to browse";

  show(tools[0]);
}
