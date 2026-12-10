import type { APIRoute, GetStaticPaths } from 'astro';
import { getAvailableBooks, type Book } from '@/lib/books';
import { bookImage } from '@/lib/og';

/** Share image of each book: /og/livros/<slug>.png */
export const getStaticPaths = (async () => {
  const books = await getAvailableBooks();
  return books.map((book) => ({ params: { slug: book.id }, props: { book } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ book: Book }> = async ({ props }) =>
  new Response(await bookImage(props.book), {
    headers: { 'Content-Type': 'image/png' },
  });
