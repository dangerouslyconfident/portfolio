import { getCollection, type CollectionEntry } from "astro:content";
import { url } from "./paths";

export type Note = CollectionEntry<"notes">;

/** Published notes, newest first. `npm run dev` also shows drafts, so they can be previewed. */
export async function getNotes(): Promise<Note[]> {
  const notes = await getCollection("notes", (n) => import.meta.env.DEV || !n.data.draft);
  return notes.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const notesUrl = (): string => url("notes/");
export const noteUrl = (n: Note): string => url(`notes/${n.id}/`);
export const feedUrl = (): string => url("notes/rss.xml");

/** "22 Dec 2026". Dates are written without a time, so they're read as UTC midnight. */
export const formatDate = (d: Date): string =>
  d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Minutes to read, at about 200 words a minute. */
export const readingTime = (n: Note): number =>
  Math.max(1, Math.round((n.body ?? "").split(/\s+/).filter(Boolean).length / 200));
