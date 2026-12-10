# AGENTS.md

Guidance for AI coding agents working on this repository. Read this file first, then the topic files in [`docs/`](docs/README.md) that match your task.

## Project

**Biblioteca Arkanis** ([bibliotecaarkanis.com.br](https://bibliotecaarkanis.com.br)) is a fan-made archive of the lore books from **Arkanis**, a Minecraft roleplay series. People come to read letters, diaries, tales and records that appear in the series. The site must be easy to read, quick to browse and feel like Minecraft without getting in the way of reading.

This is the `v2` branch: a rebuild from scratch with Astro. The `v1` branch is the current site in production (Next.js). Do not change `v1` unless the task is explicitly about it.

## Stack

- [Astro](https://astro.build) 7, static output, TypeScript in strict mode.
- Plain CSS with design tokens as custom properties (`src/styles/tokens.css`). No Tailwind, no CSS-in-JS.
- Self-hosted fonts with Fontsource: Pixelify Sans, Crimson Pro, Atkinson Hyperlegible.
- `@astrojs/sitemap` for the sitemap; share images drawn at build time with Satori + resvg (`src/lib/og.ts`, served under `/og/`).
- Hosting: Cloudflare Workers with static assets (production branch `v2`): `dist/` is served as assets and `worker/index.ts` handles `/api/*` (the forms: D1, R2, Turnstile, Discord; the /painel board and its admin behind Cloudflare Access; the live presence counter: a Durable Object over WebSockets). Config in `wrangler.jsonc`. Search: a JSON index of the book text built with the site (`/search-index.json`), searched in the browser. See [`docs/architecture.md`](docs/architecture.md).

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server at http://localhost:4321
npm run build        # astro check + static build to dist/
npm run preview      # serve the build locally
npm run check        # type-check .astro and .ts files
npm run format       # format with Prettier
npm run format:check # check formatting
npx tsc -p worker/tsconfig.json      # type-check the Worker (worker/, server/)
npx wrangler dev                     # run the built site with the form API (see docs/forms-setup.md)
```

Before you finish a task, run `npm run build` and `npm run format:check`. Both must pass.

## Structure

```text
public/            favicons, web manifest, robots.txt (served as-is)
src/
  assets/          logo and images processed by Astro
  components/      reusable .astro components
  layouts/         BaseLayout.astro (fonts, global CSS, <head>, skip link)
                   PageLayout.astro (header + main + footer; use it for every page)
  pages/           routes (`og/` holds the share image endpoints)
  styles/
    tokens.css     design tokens (generated from the design system)
    global.css     reset, base typography, focus ring, reduced motion
docs/              project documentation (read before larger changes)
```

Import from `src/` with the `@/` alias (`import Brand from '@/components/Brand.astro'`).

## Conventions

- **Language:** code, identifiers, comments, commit messages and docs in English (en-US). Everything the reader sees on the site is in Brazilian Portuguese (pt-BR).
- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) in English: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`, `style:`, `perf:`. Small, focused commits.
- **Components:** one component per `.astro` file, PascalCase names, scoped `<style>`. Use tokens, never raw hex values or pixel values that already exist as tokens.
- **JavaScript:** ship as little as possible. Static HTML first; add client scripts only for real interaction (filters, load more, reading settings, menu, forms).
- **Formatting:** Prettier (`.prettierrc.json`), 2 spaces, single quotes, 100 columns.

## Design rules (non-negotiable)

The full design system is in [`docs/design-system.md`](docs/design-system.md). The short version:

- **Pixel outside, book inside.** Pixelify Sans and pixel bevels for the interface (headings, buttons, chips, menu). Book text is always Crimson Pro or Atkinson Hyperlegible, never pixel type.
- **Everything is a block.** No rounded corners anywhere (`--radius-pixel: 0`). Boxes and buttons have a 3px black border and an inner bevel.
- **Dark, cool Arkanya night** background with magenta/lilac highlights and the brand red in small doses.
- **Color has meaning.** Each collection and each ghost has its own color; don't use them as decoration.
- No emoji (use the pixel icons), no justified text, no blurred shadows except `--shadow-glow-arkanya`.
- Pixel art always renders crisp (`shape-rendering: crispEdges` / `image-rendering: pixelated`).

## Accessibility (required)

- Text contrast of at least 4.5:1. The token table lists ratios; don't introduce new text colors without checking.
- Keyboard focus: the yellow pixel ring from `global.css` (`:focus-visible`). Never remove it. Inside a reader paper, set `--color-focus` to the paper ink.
- Real `<button>` and `<a>` elements; nothing clickable on a `div`. Touch targets of at least 44px.
- Visible labels on form fields, errors linked with `aria-describedby`, error summary on submit.
- Every animation stops under `prefers-reduced-motion: reduce`.
- `lang="pt-BR"` on the document; meaningful `alt` text; decorative SVGs get `aria-hidden="true"`.

## Content

Books are Markdown files with frontmatter in the `books` content collection (`src/content/books/`). Collections, the schema and how to add a book are in [`docs/content.md`](docs/content.md). Book text is transcribed exactly as it appears in the series: don't "fix" in-world spelling or style.

## Don'ts

- Don't add dependencies without a clear need; prefer the platform.
- Don't edit `src/styles/tokens.css` by hand to add one-off values; tokens come from the design system.
- Don't push, force-push or delete branches. The maintainer pushes.
- Don't commit `.env`, `.dev.vars` or any secret.
