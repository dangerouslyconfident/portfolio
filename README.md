# portfolio

My personal site: a retro-futurist, CRT-styled portfolio with liquid-glass panels, particle effects and a working terminal. Live at **[dangerouslyconfident.github.io/portfolio](https://dangerouslyconfident.github.io/portfolio/)**.

Built with **Astro** and **TypeScript**. Every page is pre-rendered to static HTML, and the only JavaScript shipped is the hand-written interactivity (about 13 KB gzipped, split per page). There is no UI framework and no CSS framework.

## Highlights

- **Content collections.** Each project is one Markdown file with typed, validated frontmatter. Project pages, the Work list, the preview cards and the Toolkit readout are all generated from it at build time.
- **Particle engine.** The hero laptop and the signature at the foot of the page are drawn off-screen, sampled into particles and animated with simple spring physics. Both share one small engine (`src/scripts/particles.ts`) and stop animating when at rest.
- **Built for weak hardware.** Background loops run at 20fps, canvases only animate during interaction, and everything respects `prefers-reduced-motion`.
- **Optimised assets.** Screenshots are resized and converted to WebP at build time (an animated GIF becomes an animated WebP). Fonts are self-hosted, subset by `unicode-range` and preloaded.
- **Light and dark themes**, applied before first paint, plus keyboard support throughout and screen-reader labels for every animated element.
- **Deployment.** GitHub Actions type-checks, builds and publishes the site to GitHub Pages on every push to `main`.

## Project structure

```
src/
  content/projects/   one Markdown file per project (the file name is the URL slug)
  content.config.ts   the schema those files are validated against
  data/               site details, toolkit modules and other structured content
  components/         page sections (Hero, Work, Toolkit, Contact, ...)
  layouts/Base.astro  the shell every page shares
  pages/              index, projects/[slug], 404
  scripts/            client-side TypeScript, one module per behaviour
  styles/             global CSS, split by section and imported in cascade order
  lib/                build-time helpers, including the Markdown plugin that lays out project pages
public/               files served as-is (a redirect for old project.html links)
```

## Adding a project

1. Create `src/content/projects/<slug>.md`. Copy the frontmatter of an existing project; the build fails with a clear message if a field is missing or wrong.
2. Write the body as plain Markdown:
   - `## Overview` first;
   - `## Key features` as a list of `- **Title**: text` items, which become the feature grid;
   - any further `## Sections`.
3. Optionally put screenshots in `src/assets/projects/<slug>/` and reference them from `cover`, `thumb` and `gallery`.
4. To list the project under a tool in the Toolkit, add its slug to that tool in `src/data/toolkit.ts`.

## Development

Requires Node 22.23 or newer (CI uses the version in `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check .astro and .ts files
npm run build     # check + build to dist/
npm run preview   # serve dist/
```

## Deployment

`.github/workflows/deploy.yml` deploys `main` to GitHub Pages. The repository's Pages source must be set to **GitHub Actions** (Settings → Pages). The workflow reads the site's URL and base path from Pages itself, so the same build works at `github.io/portfolio` and on a custom domain.
