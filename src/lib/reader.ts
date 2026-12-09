/*
  Helpers for the reader page (/livros/<slug>): reading time and the books around the
  current one. Pages are laid out in the browser (src/scripts/reader.ts).
*/
import { compareKeys } from '@/lib/sort';
import { fullTitleKey, type Book } from '@/lib/books';

const WORDS_PER_MINUTE = 200;

/** Reading time in minutes (at least 1). */
export function readingMinutes(plainText: string): number {
  const words = plainText.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** Books of the same collection in title order, for "anterior/próximo" and "Mais nesta coleção". */
export function collectionNeighbours(book: Book, books: Book[]) {
  const sameCollection = books
    .filter((b) => b.data.collection === book.data.collection)
    .sort((a, b) => compareKeys(fullTitleKey(a), fullTitleKey(b)));
  const index = sameCollection.findIndex((b) => b.id === book.id);
  const others = [...sameCollection.slice(index + 1), ...sameCollection.slice(0, index)];
  return {
    previous: index > 0 ? sameCollection[index - 1] : undefined,
    next: index < sameCollection.length - 1 ? sameCollection[index + 1] : undefined,
    more: others.slice(0, 4),
  };
}
