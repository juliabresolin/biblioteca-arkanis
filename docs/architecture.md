# Architecture and decisions

## Branches and deploy

| Branch | What                                                    | Hosting                                  |
| ------ | ------------------------------------------------------- | ---------------------------------------- |
| `v1`   | Current site (Next.js 13 + Contentlayer), in production | Vercel                                   |
| `v2`   | This rebuild (Astro)                                    | Cloudflare Pages, production branch `v2` |

`main` was removed. When v2 is ready, the domain moves to Cloudflare Pages, `v2` becomes the default branch and the Vercel project is paused. Feature work happens on short branches (`feat/reader`, `feat/search`) with PRs into `v2`; each gets a Cloudflare preview.

## Rendering

Static output (`astro build` → `dist/`). Pages are HTML first; client JavaScript only where there is interaction:

- shelf filters, sorting and "Carregar mais" (`src/components/home/Shelf.astro`: every book is rendered as a link, and a small script filters, sorts and pages the list using `data-*` attributes; without JavaScript the full list shows and the controls are hidden);
- reading settings and progress;
- mobile menu and reading-settings sheet;
- forms.

No UI framework for now. If an island grows complex, prefer a small framework-free script; add a framework only with a clear reason.

URLs have no trailing slash and pages are emitted as files (`build.format: 'file'`).

## Search

Search runs fully in the browser over a small index built with the site:

- `src/pages/search-index.json.ts` writes `/search-index.json`: the plain text of every available book (about 330 KB, 125 KB gzipped). It is fetched only when someone focuses the search field or opens a link with `?q=`.
- `src/scripts/shelf.ts` matches substrings in the title, the author and the text, ignoring case and accents (`src/lib/search.ts`), so "essys" finds "Éssys" and partial words work. Results respect the shelf filters and sorting.
- Each result shows the title and author with the match highlighted and an excerpt around the first match in the text (or the beginning of the book when the match is only in the title or author).

Pagefind was the first plan, but it indexes built pages (the reader doesn't exist yet), matches whole words only and adds a second build step; with ~190 books a plain index is simpler and matches the prototype's behaviour. Revisit if the library grows past a few MB of text.

## Reader settings and progress

Stored in `localStorage` (no accounts):

- `ba:reader` → `{ size, paper, font, leading }`
- `ba:progress` → per book `{ page, total, position, updatedAt }` (`position` is the share of the text already read, so it survives a different page count); the most recent one feeds "Continuar lendo" on the home page.

An inline script right after the paper (`src/pages/livros/[slug].astro`) applies the settings before the first paint, so the paper never flashes in the default look; `src/scripts/reader.ts` lays out the pages once the fonts load and handles changes.

Wrap every read/write in `try/catch`: storage can be unavailable.

## Forms

`/contribuir` and `/reportar` post `multipart/form-data` to `/api/contribuir` and `/api/reportar` (Cloudflare Pages Functions in `functions/api/…`, still to build). Field names: `titulo`, `autor`, `colecao`, `onde`, `texto`, `prints` (files), `nome`, `contato`; and `tipo`, `livro`, `livro_slug`, `descricao`, `prints`, `contato`. The UI (`src/scripts/forms.ts`) validates first and shows the failure alert for any non-2xx answer. The functions will use:

- **Turnstile** (invisible/managed) against spam, verified server-side;
- **D1** table for submissions with a status: `new`, `reviewing`, `accepted`, `published`, `rejected`;
- **R2** for uploaded screenshots (PNG/JPG, up to 5 × 10 MB);
- a **Discord webhook** to a private channel to notify new submissions (no personal profiles exposed);
- later, an admin page protected by **Cloudflare Access** to review submissions.

Contact details are optional, used only to reply, never shown, and deleted when the submission is closed. Secrets go in Cloudflare environment variables (`.dev.vars` locally, never committed).

## Fonts and assets

Fonts are self-hosted through Fontsource, imported in `BaseLayout.astro` (only the weights in use). Favicons and the web manifest live in `public/`. The Arkanis logo is `src/assets/logo-arkanis.svg`, used as an SVG component.

## SEO and sharing

- Canonical URL, Open Graph and Twitter tags in `BaseLayout.astro`; sitemap via `@astrojs/sitemap`; `robots.txt` points to it.
- Planned: a share image per book (1200×630: title in pixel type, the book in the collection color, the Arkanis logo), generated at build time.

## Analytics

Planned: Cloudflare Web Analytics (cookie-free, no consent banner needed).
