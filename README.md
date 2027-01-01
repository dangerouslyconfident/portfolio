# portfolio

My personal site. Live at **[aakashk.is-a.dev](https://aakashk.is-a.dev)**.

Built with **Astro** and **TypeScript**. Every page is pre-rendered to static HTML, and the only JavaScript shipped is the hand-written interactivity (about 16 KB gzipped in all, split per page). There is no UI framework and no CSS framework.

## Project structure

```
src/
  content/projects/   one Markdown file per project (the file name is the URL slug)
  content/notes/      one Markdown file per note, plus _template.md to copy
  content.config.ts   the schema those files are validated against
  data/               site details, toolkit modules and other structured content
  components/         page sections (Hero, Work, Toolkit, Contact, ...)
  layouts/Base.astro  the shell every page shares
  pages/              index, projects/[slug], notes/, 404
  scripts/            client-side TypeScript, one module per behaviour
  styles/             global CSS, split by section and imported in cascade order
  lib/                build-time helpers, including the Markdown plugin that lays out project pages
  integrations/       build steps: preload links for shared scripts
public/               files served as-is (the service worker, a redirect for old project.html links)
resume/resume.typ     the resume, compiled to /resume.pdf
tools/                build-time tools (the link checker)
```
