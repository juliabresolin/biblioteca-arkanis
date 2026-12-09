/* Sorting helpers shared by the build and the shelf script (no Astro imports here). */

/** Sorting and comparing in Portuguese, with numbers in natural order ("Volume 2" < "Volume 10"). */
export const collator = new Intl.Collator('pt-BR', { numeric: true, sensitivity: 'base' });

/** Removes accents and leading punctuation, so "À prefeitura" files under A and "..." has no letter. */
export function sortKey(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .toLowerCase();
}

/** Initial letter for the A–Z filter, or an empty string when the title starts with no letter. */
export function initialLetter(title: string): string {
  const first = sortKey(title).charAt(0).toUpperCase();
  return /^[A-Z]$/.test(first) ? first : '';
}

/** Compares two sort keys; books whose title has no letter or number go last. */
export function compareKeys(a: string, b: string): number {
  if (!a !== !b) return a ? -1 : 1;
  return collator.compare(a, b);
}
