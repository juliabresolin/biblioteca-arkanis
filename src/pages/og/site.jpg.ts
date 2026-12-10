import type { APIRoute } from 'astro';
import { getAvailableBooks } from '@/lib/books';
import { siteImage } from '@/lib/og';

/** Default share image: /og/site.jpg */
export const GET: APIRoute = async () => {
  const books = await getAvailableBooks();
  return new Response(await siteImage(books.length), {
    headers: { 'Content-Type': 'image/jpeg' },
  });
};
