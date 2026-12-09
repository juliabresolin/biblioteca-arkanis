# Content: books and collections

## Books

The library has about 190 books today (the v1 site keeps them as `.mdx` files in `content/books/`, some marked unavailable). Each book becomes one page at `/livros/<slug>`, rendered as HTML text. Never publish books as PDFs or images: text must be resizable, searchable, readable by screen readers and indexable.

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

## Planned schema

Books will live in an Astro content collection (`src/content/books/*.md`), validated with Zod in `src/content.config.ts`:

```md
---
title: 'Diário de Moah — Dia 56'
author: 'Moah' # omit when unknown; shows "Autor desconhecido"
collection: 'diarios'
source: 'Live do Pac, 12/11/2025, 1:24:30' # where it appears in the series
mentions: ['Moah', 'Valigma'] # "Mencionados no texto"
contributor: 'Lua' # optional, "Enviado por"
added: 2026-12-09
available: true # false hides the book without deleting it
---

Book text. Separate pages with a line containing only `---page---` (final marker to be defined with the reader).
```

Reading time is computed from the text. The `description` field from v1 is mostly empty and can go.

## Migration from v1

1. Read `content/books/*.mdx` from the `v1` branch (`git show v1:content/books/<file>`), never by checking out `v1` in the working tree.
2. Map the v1 frontmatter (`title`, `description`, `author`, `available`) to the schema above; fill `collection` and `source` where they are known, leave a list of books that need a manual check.
3. Keep the text untouched apart from Markdown clean-up.

While v1 is still in production, new books are added to `v1` first and synced to `v2` with the migration script.

## Adding a book (after launch)

Add one `.md` file with the frontmatter above, run `npm run build` (the schema check catches missing fields), commit as `feat(books): add <title>`, open a PR to `v2`.

## Submissions

Books sent through `/contribuir` and reports from `/reportar` are stored for review (see [architecture.md](architecture.md#forms)). An accepted submission becomes a book file; credit the contributor in `contributor` when they gave a name.
