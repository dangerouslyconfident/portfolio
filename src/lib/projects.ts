import { getCollection, type CollectionEntry } from "astro:content";
import { CATEGORIES } from "../data/site";
import { url } from "./paths";

export type Project = CollectionEntry<"projects">;

/** Every project, in the order set by each file's `order` field. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection("projects");
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const projectUrl = (p: Project): string => url(`projects/${p.id}/`);

export const catLabel = (p: Project): string => p.data.cats.map((c) => CATEGORIES[c]).join(", ");

/** "owner/repo" from a GitHub URL. */
export const repoPath = (href: string): [owner: string, repo: string] => {
  const [owner = "", repo = ""] = href.replace(/^https?:\/\/(www\.)?github\.com\//, "").replace(/\/$/, "").split("/");
  return [owner, repo];
};
