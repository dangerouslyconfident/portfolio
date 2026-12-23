/*
  Scripts share a few small modules (env, particles, format). The browser only
  finds out about those after downloading the scripts that import them, which costs
  an extra round trip before anything on the page moves. This adds a
  <link rel="modulepreload"> for each one, so they all download together.
*/
import { readFile, readdir, writeFile } from "node:fs/promises";
import type { AstroIntegration } from "astro";

const IMPORT = /(?:from|import)\s*["'`]\.\/([\w.-]+\.js)["'`]/g;
const SCRIPT = /<script type="module" src="([^"]*\/)([\w.-]+\.js)"/g;

export default function modulePreload(): AstroIntegration {
  return {
    name: "modulepreload",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const assets = new URL("_astro/", dir);
        const imports = new Map<string, string[]>();
        for (const file of await readdir(assets)) {
          if (!file.endsWith(".js")) continue;
          const code = await readFile(new URL(file, assets), "utf8");
          imports.set(file, [...code.matchAll(IMPORT)].map((m) => m[1]!));
        }

        const pages = (await readdir(dir, { recursive: true })).filter((f) => f.endsWith(".html"));
        let count = 0;
        for (const page of pages) {
          const path = new URL(page.replaceAll("\\", "/"), dir);
          const html = await readFile(path, "utf8");
          const entries = [...html.matchAll(SCRIPT)];
          const seen = new Set(entries.map((m) => m[2]!));
          const extra: string[] = [];
          const visit = (file: string) => {
            for (const dep of imports.get(file) ?? []) {
              if (seen.has(dep)) continue;
              seen.add(dep);
              extra.push(dep);
              visit(dep);
            }
          };
          entries.forEach((m) => visit(m[2]!));
          if (!extra.length) continue;
          const links = extra.map((file) => `<link rel="modulepreload" href="${entries[0]![1]}${file}">`).join("");
          await writeFile(path, html.replace("</head>", () => `${links}</head>`));
          count += extra.length;
        }
        logger.info(`${count} preloads added across ${pages.length} pages`);
      },
    },
  };
}
