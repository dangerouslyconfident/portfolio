import { defineCollection, type ImageFunction } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { CATEGORY_KEYS } from "./data/site";

/*
  One Markdown file per project in src/content/projects/. The file name is the URL
  slug (/projects/<slug>/). Frontmatter holds the facts shown in the cards; the body
  is the write-up: "## Overview" first, then "## Key features" as a list of
  "**Title**: text" items, then any further "## Sections". Screenshots go in
  src/assets/projects/<slug>/ and are referenced relative to the Markdown file;
  Astro resizes and converts them at build time.
*/
const shot = (image: ImageFunction) =>
  z.object({
    src: image(),
    alt: z.string().optional(),
    caption: z.string().optional(),
    /** CSS object-position, for choosing which part of a cropped image shows */
    position: z.string().optional(),
  });

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Position in the list: lower comes first */
      order: z.number(),
      year: z.number().int(),
      cats: z.array(z.enum(CATEGORY_KEYS)).min(1),
      tagline: z.string(),
      role: z.string(),
      status: z.string().optional(),
      credits: z.string().optional(),
      stack: z.array(z.string()).min(1),
      skills: z.array(z.string()).default([]),
      links: z.object({
        repo: z.url().optional(),
        live: z.url().optional(),
        download: z.url().optional(),
      }),
      /** CSS background behind the screenshot frames */
      tone: z.string(),
      cover: shot(image).optional(),
      /** A still for the preview card on the home page (defaults to the cover) */
      thumb: shot(image).optional(),
      gallery: z.array(shot(image)).optional(),
    }),
});

export const collections = { projects };
