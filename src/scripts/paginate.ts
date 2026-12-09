/*
  Lays out the book text in pages of at most `lines` lines, measured in the browser with
  the current width, font, size and line spacing. Paragraphs that don't fit are split
  between words (keeping their inline markup); a heading never ends a page.
*/

const HEADING = /^H[1-6]$/;

/** Elements that may be cut in two when they don't fit at the end of a page. */
const SPLITTABLE = new Set(['P', 'LI', 'BLOCKQUOTE', 'DIV', 'SMALL', 'UL', 'OL']);

/** Positions (text node + offset) where a block can be cut: every run of whitespace. */
function breakPoints(root: Element): { node: Text; offset: number }[] {
  const points: { node: Text; offset: number }[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    for (const match of node.data.matchAll(/\s+/g)) {
      points.push({ node, offset: match.index });
    }
  }
  return points;
}

/** Cuts `block` at a break point: returns the part before it and the part after it. */
function cut(block: Element, point: { node: Text; offset: number }): [Element, Element] {
  const range = document.createRange();
  range.setStart(block, 0);
  range.setEnd(point.node, point.offset);
  const head = block.cloneNode(false) as Element;
  head.append(range.cloneContents());

  range.setStart(point.node, point.offset);
  range.setEnd(block, block.childNodes.length);
  const tail = block.cloneNode(false) as Element;
  tail.append(range.cloneContents());
  tail.classList.add('is-continued');
  // Drop the whitespace the cut started on.
  const first = document.createTreeWalker(tail, NodeFilter.SHOW_TEXT).nextNode() as Text | null;
  if (first) first.data = first.data.replace(/^\s+/, '');
  return [head, tail];
}

const hasText = (el: Element) => (el.textContent ?? '').trim() !== '';

/**
 * Splits `blocks` (top-level elements of the book) into pages whose height is at most
 * `maxHeight` px when laid out in `measure` (an empty element styled like a page).
 */
export function paginate(blocks: Element[], measure: HTMLElement, maxHeight: number): Element[][] {
  const pages: Element[][] = [];
  const queue = blocks.map((block) => block.cloneNode(true) as Element);
  let page: Element[] = [];
  measure.replaceChildren();

  const fits = () => measure.scrollHeight <= maxHeight + 1;
  const closePage = () => {
    // A heading at the bottom moves to the next page with its text.
    const carried: Element[] = [];
    while (page.length > 1 && HEADING.test(page.at(-1)!.tagName)) carried.unshift(page.pop()!);
    pages.push(page);
    page = [];
    measure.replaceChildren();
    queue.unshift(...carried);
  };

  while (queue.length > 0) {
    const block = queue.shift()!;
    measure.append(block);
    if (fits()) {
      page.push(block);
      continue;
    }

    if (SPLITTABLE.has(block.tagName) && hasText(block)) {
      // Find the longest head of the block that still fits (binary search over the cut points).
      const points = breakPoints(block);
      measure.removeChild(block);
      let low = 0;
      let high = points.length - 1;
      let best = -1;
      let bestHead: Element | null = null;
      while (low <= high) {
        const mid = (low + high) >> 1;
        const [head] = cut(block, points[mid]);
        measure.append(head);
        const ok = fits() && hasText(head);
        measure.removeChild(head);
        if (ok) {
          best = mid;
          bestHead = head;
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }
      if (best >= 0 && bestHead) {
        const [, tail] = cut(block, points[best]);
        measure.append(bestHead);
        page.push(bestHead);
        closePage();
        queue.unshift(tail);
        continue;
      }
    } else {
      measure.removeChild(block);
    }

    if (page.length === 0) {
      // Nothing fits on an empty page (an image, a very long word): it gets a page of its own.
      page.push(block);
      closePage();
    } else {
      closePage();
      queue.unshift(block);
    }
  }
  if (page.length > 0) pages.push(page);
  measure.replaceChildren();
  return pages.length > 0 ? pages : [[]];
}
