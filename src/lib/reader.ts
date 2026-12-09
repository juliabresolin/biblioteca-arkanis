/*
  Helpers for the reader page (/livros/<slug>): splitting the rendered book into
  pages, reading time and the books around the current one.
*/
import { compareKeys } from '@/lib/sort';
import { fullTitleKey, type Book } from '@/lib/books';

/** About how many characters of text go on one page (a few paragraphs). */
const PAGE_CHARS = 1800;
/** A last page shorter than this joins the previous one. */
const MIN_LAST_PAGE_CHARS = 450;
const WORDS_PER_MINUTE = 200;

const VOID_ELEMENTS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'source',
  'track',
  'wbr',
]);

/** Splits rendered Markdown HTML into its top-level blocks (paragraphs, headings, quotes…). */
export function splitBlocks(html: string): string[] {
  const blocks: string[] = [];
  const tag = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g;
  let depth = 0;
  let start = 0;
  const push = (end: number) => {
    const block = html.slice(start, end).trim();
    if (block) blocks.push(block);
    start = end;
  };

  for (let match = tag.exec(html); match; match = tag.exec(html)) {
    if (match[0].startsWith('<!--')) continue;
    const [, closing, name, selfClosing] = match;
    if (closing) {
      depth = Math.max(0, depth - 1);
      if (depth === 0) push(tag.lastIndex);
    } else if (VOID_ELEMENTS.has(name.toLowerCase()) || selfClosing) {
      if (depth === 0) {
        push(match.index);
        push(tag.lastIndex);
      }
    } else {
      if (depth === 0) push(match.index);
      depth += 1;
    }
  }
  push(html.length);
  return blocks;
}

const textLength = (html: string) =>
  html
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim().length;
const isHeading = (html: string) => /^<h[1-6][\s>]/i.test(html);

/**
 * Groups the book into pages of about PAGE_CHARS characters without splitting a
 * paragraph. A heading never ends a page, and a very short last page joins the previous one.
 */
export function paginate(html: string): string[] {
  const pages: string[][] = [[]];
  let length = 0;
  for (const block of splitBlocks(html)) {
    const current = pages.at(-1)!;
    if (current.length > 0 && length >= PAGE_CHARS) {
      // Carry a trailing heading over to the new page.
      const carried = isHeading(current.at(-1)!) ? [current.pop()!] : [];
      pages.push([...carried, block]);
      length = [...carried, block].reduce((sum, b) => sum + textLength(b), 0);
    } else {
      current.push(block);
      length += textLength(block);
    }
  }
  if (pages.length > 1 && length < MIN_LAST_PAGE_CHARS) {
    const last = pages.pop()!;
    pages.at(-1)!.push(...last);
  }
  return pages.filter((page) => page.length > 0).map((page) => page.join('\n'));
}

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
