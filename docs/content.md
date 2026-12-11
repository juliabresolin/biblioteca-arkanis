# Content: books and collections

## Books

The library has 196 books (190 available), migrated from the v1 site. Each book becomes one page at `/livros/<slug>`, rendered as HTML text. Never publish books as PDFs or images: text must be resizable, searchable, readable by screen readers and indexable.

Transcribe the text exactly as it appears in the series, including in-world spelling and style. Don't "correct" the author's voice; only fix transcription mistakes.

## Collections

| Key          | Name on the site | Color token                     |
| ------------ | ---------------- | ------------------------------- |
| `cartas`     | Cartas           | `--color-collection-letters`    |
| `diarios`    | Diários          | `--color-collection-diaries`    |
| `contos`     | Contos           | `--color-collection-tales`      |
| `farol`      | O meu farol      | `--color-collection-lighthouse` |
| `documentos` | Documentos       | `--color-collection-documents`  |
| `poemas`     | Poemas           | `--color-collection-poems`      |
| `ensaios`    | Ensaios          | `--color-collection-essays`     |
| `registros`  | Registros        | `--color-collection-records`    |

Collection keys are content (pt-BR) and appear in URLs and data; the token names are English.

## Schema

Books live in an Astro content collection: one file per book in `src/content/books/<slug>.md`, validated with Zod in `src/content.config.ts`. The collection list (key, label, color) is in `src/data/collections.ts`.

```md
---
title: 'Diário de Moah'
subtitle: 'Dia 56' # optional, shown under the title
author: 'Moah' # omit when unknown; in-world values like "Desconhecido" are kept
collection: diarios
date: '21/11/1957' # optional, in-world date as written
source: 'Live do Pac, 12/11/2025, 1:24:30' # optional, where it appears in the series
contributor: 'Lua' # optional, "Enviado por"
added: 2026-12-09 # optional
available: true # false hides the book without deleting it
legacyPath: 'moah/diario-do-moah-dia-56' # v1 path, only for migrated books
---

Book text in Markdown. The reader splits it into pages of at most 12 lines automatically.
```

Reading time is computed from the text. Blank optional fields (`subtitle: ""`, `author: ""`, `date: ""`, `contributor: ""`…) count as not set, so a file can keep every field and fill in only what it has.

Fields the books actually use, in this order: `title`, `subtitle`, `author`, `collection`, `date`, `added`, `available`, `legacyPath` (for new books, the file's slug), `contributor`. `source` exists in the schema but no book uses it.

### Colored words

Some books color a word (e.g. **Arkanya** in pink). Use a span with an ink class, never an inline color:

```md
<span class="ink-pink">**Arkanya**</span>
```

Classes: `ink-pink`, `ink-red`, `ink-purple`, `ink-green`, `ink-yellow`, `ink-amber`, `ink-blue` (`src/styles/book.css`). Each reader paper sets its own `--ink-*` values so the text keeps at least 4.5:1 contrast.

## Migration from v1

`node scripts/migrate-v1.mjs` (add `--dry-run` to only print the counts) rebuilds `src/content/books/` from the `v1` branch:

1. Reads `content/books/**/*.mdx` with `git show v1:...`, never by checking out `v1`.
2. Flattens the v1 folders (series) into one folder. The type of book comes from `scripts/v1-collections.json` (v1 path → collection key); the script stops if a book is missing from it. Two books that share a file name with another get a `-preludio` suffix.
3. Maps the frontmatter: v1 `description` (mostly empty, sometimes "Volume 1" or "Dia 56") becomes `subtitle`; empty `author` is dropped; `available: false` is kept; `added` is the date the file first appeared in v1's git history.
4. Converts MDX to Markdown + HTML: `className` → `class`, Tailwind text colors → `ink-*` classes, blank lines inside HTML blocks so Markdown still works there. The text is otherwise untouched.
5. Writes `public/_redirects` (read by Cloudflare static assets) so the old `/books/<v1 path>` URLs go to `/livros/<slug>`.

While v1 is still in production, new books are added to `v1` first, mapped in `scripts/v1-collections.json` and synced by running the script again. The script overwrites `src/content/books/`, so after launch, edit the `.md` files directly and stop using it.

## Adding a book (after launch)

Add one `.md` file with the frontmatter above (from a submission, "Copiar Markdown" in `/painel/admin` copies it with every field, filled from the submission or left blank, and suggests the file name), run `npm run build` (the schema check catches missing fields), commit as `feat(books): add <title>`, open a PR to `v2`.

## Submissions

Books sent through `/contribuir` and reports from `/reportar` are stored for review (see [architecture.md](architecture.md#forms)). An accepted submission becomes a book file; credit the contributor in `contributor` when they gave a name.
