/**
 * The "BIBLIOTECA" pixel lettering of the site signature, drawn on a 5×7 grid.
 * Used by the header (Brand.astro) and the share images (src/lib/og.ts).
 */

// 7 rows per glyph; "1" is a filled pixel.
const GLYPHS: Record<string, string[]> = {
  A: ['0110', '1001', '1001', '1111', '1001', '1001', '1001'],
  B: ['1110', '1001', '1001', '1110', '1001', '1001', '1110'],
  C: ['0111', '1000', '1000', '1000', '1000', '1000', '0111'],
  E: ['1111', '1000', '1000', '1110', '1000', '1000', '1111'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  L: ['1000', '1000', '1000', '1000', '1000', '1000', '1111'],
  O: ['0110', '1001', '1001', '1001', '1001', '1001', '0110'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'],
};

const LETTER_GAP = 1;

export const PIXEL_WORD_HEIGHT = 7;

/** One SVG path per letter (in grid units) and the total width of the word. */
export function pixelWord(word: string): { letters: string[]; width: number } {
  let cursor = 0;
  const letters: string[] = [];
  for (const letter of word) {
    const rows = GLYPHS[letter];
    if (!rows) throw new Error(`No pixel glyph for "${letter}"`);
    let path = '';
    rows.forEach((row, y) => {
      [...row].forEach((cell, x) => {
        if (cell === '1') path += `M${cursor + x} ${y}h1v1h-1z`;
      });
    });
    letters.push(path);
    cursor += rows[0].length + LETTER_GAP;
  }
  return { letters, width: cursor - LETTER_GAP };
}
