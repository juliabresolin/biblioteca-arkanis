/*
  Text search helpers shared by the build (search index) and the shelf script.
  Matching is a plain substring search that ignores case and accents, like the
  prototype: "essys" finds "Éssys", "valig" finds "Valigma".
*/

/**
 * Lowercases and removes accents one UTF-16 unit at a time, so the folded string has
 * exactly the same length as the original and a match position maps back to it.
 */
export function fold(text: string): string {
  let out = '';
  for (const unit of text.split('')) {
    const base = unit.normalize('NFD').charAt(0).toLowerCase().charAt(0);
    out += base || unit;
  }
  return out;
}

/** Folds a query typed by the reader and collapses its spaces. */
export function normalizeQuery(query: string): string {
  return fold(query.trim().replace(/\s+/g, ' '));
}

/** One book in the search index served at /search-index.json. */
export interface SearchIndexEntry {
  id: string;
  text: string;
}

/** Book text cut around a match, with the match itself kept apart for highlighting. */
export interface Excerpt {
  before: string;
  hit: string;
  after: string;
}

const BEFORE = 90;
const AFTER = 120;
const START_LENGTH = 200;

/** Excerpt around the first match of `foldedQuery` in the text, or null when there is none. */
export function excerptAround(
  text: string,
  foldedText: string,
  foldedQuery: string,
): Excerpt | null {
  const index = foldedText.indexOf(foldedQuery);
  if (index < 0) return null;
  const end = index + foldedQuery.length;

  let from = Math.max(0, index - BEFORE);
  let to = Math.min(text.length, end + AFTER);
  // Cut at word boundaries.
  if (from > 0) from = text.indexOf(' ', from) + 1 || from;
  if (from > index) from = index;
  if (to < text.length) to = text.lastIndexOf(' ', to) > end ? text.lastIndexOf(' ', to) : to;

  return {
    before: (from > 0 ? '…' : '') + text.slice(from, index),
    hit: text.slice(index, end),
    after: text.slice(end, to) + (to < text.length ? '…' : ''),
  };
}

/** The beginning of the book, for results that matched only the title or the author. */
export function excerptStart(text: string): Excerpt {
  if (text.length <= START_LENGTH) return { before: text, hit: '', after: '' };
  const cut = text.lastIndexOf(' ', START_LENGTH);
  return { before: text.slice(0, cut > 0 ? cut : START_LENGTH) + '…', hit: '', after: '' };
}

/** Plain text of a book written in Markdown + a little HTML, for searching and excerpts. */
export function markdownToPlainText(markdown: string): string {
  return markdown
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/gm, ' ')
    .replace(/^\s{0,3}(?:#{1,6}\s+|(?:>\s?)+|[-*+]\s+|\d+\.\s+)/gm, '')
    .replace(/(\*{1,3}|_{2,3}|`+|~~)/g, '')
    .replace(/(^|\s)_(\S)/g, '$1$2')
    .replace(/(\S)_(?=\s|$|[.,;:!?])/g, '$1')
    .replace(/\\$/gm, '')
    .replace(/\\([\\`*_{}[\]()#+\-.!>])/g, '$1')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}
