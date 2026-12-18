/** Small formatting helpers shared by build-time components and client scripts. */
export const pad2 = (n: number): string => String(n).padStart(2, "0");

/** "Node.js & Express" -> "node-js-and-express", "C++" -> "cpp", "C#" -> "csharp" */
export const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/\+\+/g, "pp")
    .replace(/#/g, "sharp")
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
