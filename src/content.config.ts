import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COLLECTION_KEYS } from '@/data/collections';

/**
 * Books: one Markdown file per book in src/content/books/<slug>.md.
 * See docs/content.md for the fields and how to add a book.
 */
const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: z.object({
    title: z.string().min(1),
    /** Shown under the title (e.g. "Volume 1", "Dia 56"). */
    subtitle: z.string().optional(),
    /** Omit when unknown. In-world values such as "Desconhecido" or "..." are kept as written. */
    author: z.string().optional(),
    collection: z.enum(COLLECTION_KEYS),
    /** In-world date of the document, free text as written in the book (e.g. "??/??/2001"). */
    date: z.string().optional(),
    /** Where the book appears in the series (episode, live, post, timestamp). */
    source: z.string().optional(),
    /** Characters and places for "Mencionados no texto". */
    mentions: z.array(z.string()).default([]),
    /** Name for "Enviado por". */
    contributor: z.string().optional(),
    /** When the book was added to the library. */
    added: z.coerce.date().optional(),
    /** false hides the book without deleting it. */
    available: z.boolean().default(true),
    /** Path of the book in v1 (content/books/<legacyPath>.mdx), used for redirects. */
    legacyPath: z.string().optional(),
  }),
});

export const collections = { books };
