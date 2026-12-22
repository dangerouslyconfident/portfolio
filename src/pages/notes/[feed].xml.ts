/*
  RSS feed of the notes at /notes/rss.xml, so people can follow along in a feed
  reader. Like the list page, it's only built once a note exists.
*/
import type { APIRoute, GetStaticPaths } from "astro";
import { SITE } from "../../data/site";
import { feedUrl, getNotes, notesUrl, noteUrl } from "../../lib/notes";

export const getStaticPaths = (async () => ((await getNotes()).length ? [{ params: { feed: "rss" } }] : [])) satisfies GetStaticPaths;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c]!);

export const GET: APIRoute = async ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const notes = await getNotes();
  const items = notes.map(
    (n) => `    <item>
      <title>${esc(n.data.title)}</title>
      <link>${abs(noteUrl(n))}</link>
      <guid>${abs(noteUrl(n))}</guid>
      <pubDate>${n.data.date.toUTCString()}</pubDate>
      <description>${esc(n.data.summary)}</description>
    </item>`,
  );
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(`${SITE.name}: notes`)}</title>
    <link>${abs(notesUrl())}</link>
    <description>${esc(`Notes by ${SITE.name}: how the projects work, and lessons from building them.`)}</description>
    <language>en</language>
    <atom:link href="${abs(feedUrl())}" rel="self" type="application/rss+xml" />
${items.join("\n")}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
