import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { COLLECTION_KEYS } from '@/data/collections';

/**
 * Optional text: a blank value ("" or only spaces, as in a book file copied from the admin
 * with "Copiar Markdown" and not filled in) counts as not set.
 */
const optionalText = z
  .string()
  .nullish()
  .transform((value) => (value && value.trim() ? value : undefined));

/**
 * Books: one Markdown file per book in src/content/books/<slug>.md.
 * See docs/content.md for the fields and how to add a book.
 */
const books = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/books' }),
  schema: z.object({
    title: z.string().min(1),
    /** Shown under the title (e.g. "Volume 1", "Dia 56"). */
    subtitle: optionalText,
    /** Omit when unknown. In-world values such as "Desconhecido" or "..." are kept as written. */
    author: optionalText,
    collection: z.enum(COLLECTION_KEYS),
    /** In-world date of the document, free text as written in the book (e.g. "??/??/2001"). */
    date: optionalText,
    /** Where the book appears in the series (episode, live, post, timestamp). */
    source: optionalText,
    /** Name for "Enviado por". */
    contributor: optionalText,
    /** When the book was added to the library. */
    added: z.coerce.date().optional(),
    /** false hides the book without deleting it. */
    available: z.boolean().default(true),
    /** Path of the book in v1 (content/books/<legacyPath>.mdx), used for redirects. */
    legacyPath: optionalText,
  }),
});

export const collections = { books };
