import { getCollection, type CollectionEntry } from 'astro:content';
import { compareKeys, sortKey } from '@/lib/sort';

export { initialLetter, sortKey } from '@/lib/sort';

export type Book = CollectionEntry<'books'>;

/** Title plus subtitle, used to tell apart books with the same title ("Contos de Arkanya"). */
export function fullTitleKey(book: Book): string {
  return sortKey([book.data.title, book.data.subtitle].filter(Boolean).join(' '));
}

/** Available books, sorted by title (A → Z). */
export async function getAvailableBooks(): Promise<Book[]> {
  const books = await getCollection('books', ({ data }) => data.available);
  return books.sort((a, b) => compareKeys(fullTitleKey(a), fullTitleKey(b)));
}

export const bookUrl = (book: Book) => `/livros/${book.id}`;
