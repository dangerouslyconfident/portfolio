/*
  Checks the links in the built site (dist/), so a renamed repo or a typo in a
  path is caught before visitors find it.

    npm run check:links                 links inside the site: every page, asset and
                                        #section a link points at must exist
    npm run check:links -- --external   links to other sites must still answer

  Run it after `npm run build`. A broken internal link is a bug in this repo, so
  CI fails the deploy on one. Other sites can be down for a while, so CI only
  reports those, apart from a weekly run that fails loudly (see deploy.yml).
*/
import { appendFile, readFile, readdir } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const external = process.argv.includes("--external");
const dist = fileURLToPath(new URL("../dist/", import.meta.url));
// Same defaults as astro.config.ts; CI passes the real values
const site = new URL(process.env.SITE_URL || "https://aakashk.is-a.dev");
const base = `/${(process.env.BASE_PATH || "/").replace(/^\/+|\/+$/g, "")}/`.replace("//", "/");
// LinkedIn answers 999 to anything that isn't a signed-in browser
const skipHosts = new Set(["linkedin.com", "www.linkedin.com"]);

async function files(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await files(path)));
    else out.push(relative(dist, path).replaceAll("\\", "/"));
  }
  return out;
}

const all = new Set(await files(dist));
const pages = new Map();
for (const file of all) if (file.endsWith(".html")) pages.set(file, await readFile(join(dist, file), "utf8"));

const decode = (s) => s.replaceAll("&amp;", "&").replaceAll("&#39;", "'").replaceAll("&quot;", '"');

/** Every URL a page points at: href, src, srcset, the command palette's data-href and its link preview. */
function linksIn(html) {
  const out = [];
  for (const m of html.matchAll(/\s(?:href|src|data-href)="([^"]*)"/g)) out.push(decode(m[1]));
  for (const m of html.matchAll(/property="og:image" content="([^"]*)"/g)) out.push(decode(m[1]));
  for (const m of html.matchAll(/\ssrcset="([^"]*)"/g))
    for (const part of decode(m[1]).split(",")) out.push(part.trim().split(/\s+/)[0]);
  return out.filter(Boolean);
}

/** The dist/ file a site path is served from, if there is one. */
function resolve(pathname) {
  if (!pathname.startsWith(base)) return null;
  const path = decodeURIComponent(pathname.slice(base.length));
  for (const candidate of [path, `${path}index.html`, `${path}/index.html`, `${path}.html`])
    if (all.has(candidate)) return candidate;
  return null;
}

const broken = []; // { url, reason, on }
const outside = new Map(); // external URL -> pages that link to it

for (const [file, html] of pages) {
  const here = new URL(base + file.replace(/(^|\/)index\.html$/, "$1"), site);
  const on = here.pathname;
  for (const raw of linksIn(html)) {
    if (/^(mailto|tel|data|javascript):/i.test(raw)) continue;
    const url = new URL(raw, here);
    if (url.origin !== site.origin) {
      if (/^https?:$/.test(url.protocol) && !skipHosts.has(url.hostname)) {
        url.hash = "";
        outside.set(url.href, (outside.get(url.href) ?? new Set()).add(on));
      }
      continue;
    }
    if (external) continue;
    const target = resolve(url.pathname);
    if (!target) {
      broken.push({ url: raw, reason: "no such page or file", on });
      continue;
    }
    const id = decodeURIComponent(url.hash.slice(1));
    if (id && target.endsWith(".html") && !pages.get(target).includes(`id="${id}"`))
      broken.push({ url: raw, reason: `no element with id="${id}"`, on });
  }
}

/** null if the URL answers, otherwise why not. Rate limits and server errors get retried. */
async function answers(url) {
  let problem = "";
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 3000 * attempt));
    try {
      const ask = (method) =>
        fetch(url, { method, redirect: "follow", signal: AbortSignal.timeout(20000), headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)" } });
      let res = await ask("HEAD");
      // Some servers don't do HEAD properly; ask again for the real thing
      if (!res.ok && res.status !== 429 && res.status < 500) res = await ask("GET");
      if (res.ok) return null;
      problem = `HTTP ${res.status}`;
      if (res.status !== 429 && res.status < 500) return problem;
    } catch (err) {
      problem = err.name === "TimeoutError" ? "timed out" : (err.cause?.code ?? err.message);
    }
  }
  return problem;
}

if (external) {
  const queue = [...outside.keys()];
  const worker = async () => {
    for (let url; (url = queue.shift()); ) {
      const reason = await answers(url);
      if (reason) for (const on of outside.get(url)) broken.push({ url, reason, on });
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

const what = external ? `${outside.size} external links` : `internal links on ${pages.size} pages`;
if (!broken.length) {
  console.log(`✓ All ${what} OK`);
} else {
  console.error(`✗ ${broken.length} broken (checked ${what}):`);
  for (const b of broken) console.error(`  ${b.url}  —  ${b.reason}  (on ${b.on})`);
}

// On GitHub Actions, list them in the run's summary page too
if (process.env.GITHUB_STEP_SUMMARY) {
  const title = external ? "External links" : "Internal links";
  const body = broken.length
    ? `| Link | Problem | Found on |\n|---|---|---|\n${broken.map((b) => `| ${b.url} | ${b.reason} | ${b.on} |`).join("\n")}`
    : `All ${what} OK.`;
  await appendFile(process.env.GITHUB_STEP_SUMMARY, `### ${title}\n\n${body}\n\n`);
}

process.exit(broken.length ? 1 : 0);
