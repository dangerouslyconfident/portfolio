import type { Element, ElementContent, RootContent } from "hast";
import { defineHastPlugin, type PluginFactoryContext } from "satteri";

/*
  Turns a project's Markdown write-up into the markup the project page styles:

    ## Overview            -> <section class="project__section reveal">
    paragraphs...              <h2>…</h2><div class="project__body project__body--lead">…</div>
                              </section>
    ## Key features        -> the same section, but a list of "**Title**: text" items
    - **Title**: text          becomes <ul class="project__features"> with <h3> + <p> cards
    ## Anything else       -> <section> with <div class="project__body">

  So a project is written as plain Markdown, with no HTML in the content files.
*/

type Node = RootContent | ElementContent;

const isEl = (n: Node | undefined, tag?: string): n is Element =>
  !!n && n.type === "element" && (!tag || n.tagName === tag);

const isBlank = (n: Node) => n.type === "text" && !n.value.trim();

const el = (tagName: string, className: string[] | null, children: ElementContent[]): Element => ({
  type: "element",
  tagName,
  properties: className ? { className } : {},
  children,
});

/** Drop whitespace-only text at either end (Markdown leaves newlines around blocks). */
const trim = <T extends Node>(nodes: T[]): T[] => {
  let a = 0, b = nodes.length;
  while (a < b && isBlank(nodes[a]!)) a++;
  while (b > a && isBlank(nodes[b - 1]!)) b--;
  return nodes.slice(a, b);
};

/** A section that is only a list of "**Title**: text" items becomes the feature grid. */
function asFeatures(content: ElementContent[]): Element | null {
  const [list, ...extra] = content;
  if (extra.length || !isEl(list, "ul")) return null;

  const cards: Element[] = [];
  for (const li of list.children) {
    if (isBlank(li)) continue;
    if (!isEl(li, "li")) return null;
    let kids = trim(li.children);
    // A "loose" list wraps each item in <p>
    if (kids.length === 1 && isEl(kids[0], "p")) kids = trim(kids[0].children);
    const [title, ...rest] = kids;
    if (!isEl(title, "strong")) return null;
    const first = rest[0];
    if (first?.type === "text") rest[0] = { ...first, value: first.value.replace(/^\s*[:—–-]\s*/, "") };
    cards.push(el("li", null, [el("h3", null, title.children), el("p", null, rest)]));
  }
  return cards.length ? el("ul", ["project__features"], cards) : null;
}

/** Group a document's top-level nodes into sections, one per "## Heading". */
function sectionize(children: RootContent[]): RootContent[] | null {
  const intro: RootContent[] = [];
  const groups: { heading: Element; content: ElementContent[] }[] = [];
  for (const node of children) {
    if (isEl(node, "h2")) groups.push({ heading: node, content: [] });
    else if (groups.length) groups.at(-1)!.content.push(node as ElementContent);
    else intro.push(node);
  }
  if (!groups.length) return null;

  return [
    ...intro,
    ...groups.map(({ heading, content }, i) => {
      const body = trim(content).filter((n) => !isBlank(n));
      const inner =
        asFeatures(body) ??
        el("div", i === 0 ? ["project__body", "project__body--lead"] : ["project__body"], body);
      return el("section", ["project__section", "reveal"], [heading, inner]);
    }),
  ];
}

const projectSections = defineHastPlugin({
  name: "project-sections",
  before(root, ctx) {
    const next = sectionize([...root.children]);
    if (next) ctx.setField(root, "children", next);
  },
});

/** Sätteri hast plugin entry: only project write-ups get this treatment. */
export default (ctx: PluginFactoryContext) =>
  !ctx.fileURL || ctx.fileURL.pathname.includes("/content/projects/") ? projectSections : null;
