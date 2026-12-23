# portfolio

My personal site. Live at **[aakashk.is-a.dev](https://aakashk.is-a.dev)**.

Built with **Astro** and **TypeScript**. Every page is pre-rendered to static HTML, and the only JavaScript shipped is the hand-written interactivity (about 16 KB gzipped in all, split per page). There is no UI framework and no CSS framework.

## Highlights

- **Content collections.** Each project is one Markdown file with typed, validated frontmatter. Project pages, the Work list, the preview cards and the Toolkit readout are all generated from it at build time.
- **Particle engine.** The hero laptop and the signature at the foot of the page are drawn off-screen, sampled into particles and animated with simple spring physics. Both share one small engine (`src/scripts/particles.ts`) and stop animating when at rest.
- **Built for weak hardware.** Background loops run at 20fps, canvases only animate during interaction, and everything respects `prefers-reduced-motion`.
- **Optimised assets.** Screenshots are resized and converted to WebP at build time, and screen recordings are short looping MP4s. Fonts are self-hosted, limited to the Latin files the site uses, and preloaded.
- **Fast on a slow connection.** GitHub Pages can take a few hundred milliseconds to answer any request, so the site avoids waiting on it: styles are inside each page, shared scripts are preloaded, the Work screenshots load before the section scrolls into view, and resting the pointer on a project fetches its page and cover ahead of the click. A small service worker (`public/sw.js`) keeps fonts, scripts and images on the device for the next visit; pages always come from the network, so a deploy shows up straight away.
- **Light and dark themes**, applied before first paint, plus keyboard support throughout and screen-reader labels for every animated element.
- **Page transitions.** Opening a project, its screenshot grows from the preview card into the project page's cover. These are the browser's own cross-document view transitions, so there's no client-side router; browsers without them just load the page.
- **Command palette.** Ctrl+K (⌘K on a Mac, or `/`) jumps to any section, project or note, and can copy the email address or switch the theme. A small tip points it out to keyboard users on their first few visits.
- **Link previews.** Sharing a project on WhatsApp, LinkedIn or Discord shows its own picture, drawn at build time from its name, tagline and screenshot (`src/lib/og.ts`). Structured data tells search engines who made what (`src/lib/schema.ts`).
- **Notes.** Write-ups in Markdown with an RSS feed. The section, its nav link and the feed only appear once the first note is published.
- **Resume as code.** The PDF at `/resume.pdf` is compiled from [Typst](https://typst.app) source on every deploy, so it never drifts from what's in the repo.
- **Link checking.** Every build checks that each link inside the site leads somewhere real, and a weekly run checks the links to other sites.
- **Deployment.** GitHub Actions type-checks, builds and publishes the site to GitHub Pages on every push to `main`.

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

## Adding a project

1. Create `src/content/projects/<slug>.md`. Copy the frontmatter of an existing project; the build fails with a clear message if a field is missing or wrong.
2. Write the body as plain Markdown:
   - `## Overview` first;
   - `## Key features` as a list of `- **Title**: text` items, which become the feature grid;
   - any further `## Sections`.
3. Optionally put screenshots in `src/assets/projects/<slug>/` and reference them from `cover`, `thumb` and `gallery`. For a screen recording, use its first frame as `src` and add `video: <slug>/<file>.mp4`. To turn a GIF into both:

   ```sh
   ffmpeg -i demo.gif -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0" -frames:v 1 demo.png
   ffmpeg -i demo.gif -vf "crop=trunc(iw/2)*2:trunc(ih/2)*2:0:0,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" \
     -c:v libx264 -preset veryslow -tune animation -crf 21 -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
     -movflags +faststart -an demo.mp4
   ```

4. If other people built it with you, start `role` with `Co-` (for example `Co-developer`), so its link preview and search data share the credit.
5. To list the project under a tool in the Toolkit, add its slug to that tool in `src/data/toolkit.ts`.

## Writing a note

1. Copy `src/content/notes/_template.md` to `src/content/notes/<slug>.md`. The file name becomes the URL: `/notes/<slug>/`.
2. Fill in the frontmatter (`title`, `date`, `summary`, optional `tags`) and write the body in plain Markdown.
3. Leave `draft: true` in while writing: drafts show up in `npm run dev` but not on the live site. Delete the line to publish.

Until the first note exists, the build prints a harmless `No files found` warning for the notes folder.

## Updating the resume

Edit `resume/resume.typ` and push; the deploy compiles it into `/resume.pdf`. To preview it locally, install [Typst](https://typst.app) (`winget install --id Typst.Typst`) and run `npm run resume`, or `typst watch resume/resume.typ public/resume.pdf` to rebuild on every save.

## Development

Requires Node 22.23 or newer (CI uses the version in `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check .astro and .ts files
npm run build     # check + build to dist/
npm run preview   # serve dist/
npm run resume    # compile the resume into public/ (needs Typst)
npm run check:links               # after a build: every link inside the site works
npm run check:links -- --external # ...and every link to another site answers
```

## Deployment

`.github/workflows/deploy.yml` deploys `main` to GitHub Pages. The repository's Pages source must be set to **GitHub Actions** (Settings → Pages). The workflow reads the site's URL and base path from Pages itself, so the same build works at `github.io/portfolio` and on a custom domain.

Each deploy also compiles the resume and checks links. A broken link inside the site stops the deploy; a broken link to another site is only reported, since other sites can be down for a while. Every Monday the workflow runs again without deploying, just to check links, and fails (which emails you) if one has broken.
