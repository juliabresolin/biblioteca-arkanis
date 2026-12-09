/*
  Search index for the shelf: the plain text of every available book.
  Fetched by the shelf script only when someone starts a search.
*/
import type { APIRoute } from 'astro';
import { getAvailableBooks } from '@/lib/books';
import { markdownToPlainText, type SearchIndexEntry } from '@/lib/search';

export const GET: APIRoute = async () => {
  const books = await getAvailableBooks();
  const index: SearchIndexEntry[] = books.map((book) => ({
    id: book.id,
    text: markdownToPlainText(book.body ?? ''),
  }));
  return new Response(JSON.stringify(index), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
