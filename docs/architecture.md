# Architecture and decisions

## Branches and deploy

| Branch | What                                                    | Hosting                                    |
| ------ | ------------------------------------------------------- | ------------------------------------------ |
| `v1`   | Current site (Next.js 13 + Contentlayer), in production | Vercel                                     |
| `v2`   | This rebuild (Astro)                                    | Cloudflare Workers, production branch `v2` |

`main` was removed. When v2 is ready, the domain moves to the Cloudflare Worker, `v2` becomes the default branch and the Vercel project is paused. Feature work happens on short branches (`feat/reader`, `feat/search`) with PRs into `v2`; each gets a Cloudflare preview.

## Rendering

Static output (`astro build` → `dist/`). Pages are HTML first; client JavaScript only where there is interaction:

- shelf filters, sorting and "Carregar mais" (`src/components/home/Shelf.astro`: every book is rendered as a link, and a small script filters, sorts and pages the list using `data-*` attributes; without JavaScript the full list shows and the controls are hidden);
- reading settings and progress;
- the live presence counter;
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

`/contribuir` and `/reportar` post `multipart/form-data` to `/api/contribuir` and `/api/reportar`, handled by the Cloudflare Worker (`worker/index.ts`; the site itself is served from `dist/` as static assets and only `/api/*` runs the Worker). Form rules are in `server/specs.ts`, the shared handling in `server/forms.ts`, bindings in `wrangler.jsonc`. Field names: `titulo`, `autor`, `colecao`, `onde`, `prints` (files, required: 1 to 10 of 8 MB; the text is transcribed from them on review), `nome`, `contato`; and `tipo`, `livro`, `livro_slug`, `descricao`, `prints` (optional, up to 5 of 10 MB), `contato`. Older submissions may also have a `texto`.

- **Turnstile** (managed, shown only when needed) against spam: the widget is in `FormArea.astro`, the token is verified server-side.
- **D1** (`DB`): tables `submissions` and `reports` (`migrations/0001_forms.sql`) with a status: `new`, `reviewing`, `accepted`, `published`, `rejected`.
- **R2** (`PRINTS`, private): screenshots (PNG/JPG checked by their first bytes; limits per form in `server/specs.ts`, mirrored by the `FileDrop` props).
- a **Discord webhook** to a private channel for new items (never with the contact).
- the **board** at `/painel` and its admin at `/painel/admin` (below).

The UI (`src/scripts/forms.ts`) validates first; it shows the success panel for a 201, a Turnstile message for a 403 and the generic failure otherwise. Contact details are optional, used only to reply, never shown, and deleted when the item is closed (the admin has an "Apagar contato" button and flags closed cards that still hold one). Secrets go in Cloudflare environment variables (`.dev.vars` locally, never committed). **Setup and local testing: [forms-setup.md](forms-setup.md).**

## Board (`/painel`) and admin (`/painel/admin`)

Every book sent and problem reported, in four columns: **Na fila** (`new`), **Em revisão** (`reviewing`), **Em transcrição** (`accepted`) and **Concluídos**, where each card says whether it was **Publicado** (`published`) or **Recusado** (`rejected`). A card's stage is one of those five; its column follows from it. Columns and problem types live in `src/data/board.ts`; the API in `server/board.ts`; extra columns and the `status_history` table in `migrations/0002_board.sql`.

- **Public** (`src/pages/painel.astro`, `src/scripts/board.ts`; an "Área da equipe" link above the filters leads to the admin, where Access asks for the login): `GET /api/painel` returns the visible cards without contact or screenshots (only how many). Filters: Todos, Livros novos, Problemas. A published card links to `book_url` ("Ler o livro" / "Ver a correção"); in Concluídos, a badge says Publicado or Recusado; a rejected card shows its reason and leaves out "Enviado por".
- **Admin** (`src/pages/painel/admin.astro`, `src/scripts/board-admin.ts`): cards are dragged between columns with SortableJS (`POST /api/admin/order` saves the column's order and stage; dropped into Concluídos a card becomes Publicado, so rejecting is done in the drawer) or opened in a `<dialog>` drawer: status, "Ocultar do painel público", a review checklist for new books (`REVIEW_CHECKLIST` in `src/data/board.ts`, saved per box in `submissions.checklist`, `migrations/0004_review_checklist.sql`), stage (Na fila, Em revisão, Em transcrição, Publicado, Recusado), reject reason (required to reject), screenshots (`GET /api/admin/prints/<kind>/<id>/<n>`, straight from R2; a click opens them full screen in the same page, with zoom by wheel, buttons, double click or pinch, and drag to move), every field, "Apagar contato", the book link, "Copiar Markdown" (a new book file with the frontmatter filled in, see `content.md`) and the status history (each move with who made it: the Access email, shown by name through `ADMIN_NAMES` in `wrangler.jsonc`; `migrations/0003_history_actor.sql`). Saved with `PATCH /api/admin/items/<kind>/<id>`; "Excluir card" (two clicks) calls `DELETE` on the same path, which removes the row, its history and its screenshots in R2 for good.
- **Who gets in:** Cloudflare Access protects `/painel/admin` and `/api/admin` (login by a code sent to an allowed email). The Worker also checks the Access token on every `/api/admin/*` call (`server/access.ts`, settings `ACCESS_TEAM_DOMAIN` and `ACCESS_AUD` in `wrangler.jsonc`), so the API stays closed on the `*.workers.dev` address or if Access is misconfigured. Changes must also come from the site's own pages (Origin check). The page itself holds no data and is `noindex`, out of the sitemap.
- Book links must point inside the site (`/livros/...`), so a card can't send people elsewhere.

## Live presence

The footer shows how many people have the site open ("12 pessoas na biblioteca agora") and each book shows "Você e mais 2 pessoas lendo agora" when someone else is on the same book.

- `server/presence.ts`: one Durable Object (`Presence`, name `global`, SQLite-backed so the Free plan allows it) holds every visitor's WebSocket with the Hibernation API. Each socket is tagged `livro:<slug>` or `site`; on every arrival or departure all sockets get `{ online }` or `{ online, reading }`. Keep-alive `ping`s are answered by the runtime (`pong`) without waking the object.
- `worker/index.ts` routes `/api/presence` there after checking it is a same-origin WebSocket upgrade. The binding and the migration that creates the class are in `wrangler.jsonc`; deploying applies them, nothing to set up in the dashboard.
- `src/scripts/presence.ts` (loaded by `PageLayout`) keeps one socket while the page is visible: it pings every 45 s, disconnects after 60 s in a hidden tab or on `pagehide`, and reconnects with backoff (giving up after 5 failed attempts). Both lines stay hidden until a count arrives, so `astro dev` (no API) and failures look like before. Counts are open tabs, not unique people.
- Local test: `npm run build && npx wrangler dev`, then open the site in two tabs.

## Fonts and assets

Fonts are self-hosted through Fontsource, imported in `BaseLayout.astro` (only the weights in use). Favicons and the web manifest live in `public/`. The Arkanis logo is `src/assets/logo-arkanis.svg`, used as an SVG component.

## SEO and sharing

- `BaseLayout.astro` prints the title, description, canonical URL (without `.html`; `/` for the home), Open Graph and Twitter tags. Pages pass `image`, `imageAlt`, `type` (`article` for books), `noindex` (the 404) and `jsonLd` through `PageLayout`.
- Share images (1200×630) are drawn at build time by `src/lib/og.ts` with Satori and resvg, using the site fonts and the logo:
  - `/og/livros/<slug>.png`: collection (color bar and label), title, subtitle, author;
  - `/og/site.jpg`: the default for the home and inner pages, over the hero image (JPEG to stay small for WhatsApp).
- Structured data (JSON-LD): `WebSite` with a `SearchAction` (`/?q=`) on the home; `Book` and `BreadcrumbList` on each book.
- Sitemap via `@astrojs/sitemap` (the 404 is left out); `robots.txt` points to it.
- Production lives on `bibliotecaarkanis.com.br` (Custom Domains on the Worker); `www` serves the same site and the canonical URL points to the bare domain.
- To check a link preview after a change: [opengraph.xyz](https://www.opengraph.xyz/), or the Facebook Sharing Debugger to refresh a cached preview.

## Analytics

Planned: Cloudflare Web Analytics (cookie-free, no consent banner needed).
