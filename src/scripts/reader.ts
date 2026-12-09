/*
  Reader page behaviour (markup in src/pages/livros/[slug].astro):
  - pages: the book is laid out in pages of at most 12 lines for the current width and
    reading settings (src/scripts/paginate.ts), again whenever those change; arrows,
    ←/→ keys, "Página X de Y", XP bar and #pagina-N in the URL;
  - progress saved per book (feeds "Continuar lendo"), as a position in the text so it
    survives a different page count;
  - reading settings (size, paper, font, line spacing), saved and kept in sync across
    the sidebar copy and the panel copy;
  - the settings panel opened from "Ajustes" (tablet) or the Aa button (phones).
  The inline script after the paper already applied the saved settings.
*/
import { paginate } from '@/scripts/paginate';
import {
  LEADINGS,
  PAPERS,
  PROGRESS_KEY,
  READING_FONTS,
  SIZE_MAX,
  SIZE_MIN,
  loadSettings,
  saveSettings,
  type ReadingSettings,
} from '@/lib/reading-settings';

const reader = document.querySelector<HTMLElement>('[data-reader]');
const paper = document.getElementById('papel');

if (reader && paper) {
  const slug = reader.dataset.slug ?? '';

  // ---- Pages ----

  const LINES_PER_PAGE = 12;

  const pagesEl = paper.querySelector<HTMLElement>('[data-pages]')!;
  const flow = paper.querySelector<HTMLElement>('[data-flow]')!;
  const blocks = Array.from(flow.children);
  const label = paper.querySelector<HTMLElement>('[data-page-label]')!;
  const progressbar = paper.querySelector<HTMLElement>('[data-progressbar]')!;
  const fill = paper.querySelector<HTMLElement>('[data-progress-fill]')!;
  const prevButton = paper.querySelector<HTMLButtonElement>('[data-page-prev]')!;
  const nextButton = paper.querySelector<HTMLButtonElement>('[data-page-next]')!;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // A hidden copy of a page, the same width, to measure the text.
  const measure = document.createElement('div');
  measure.className = 'book-page book-measure';
  measure.setAttribute('aria-hidden', 'true');

  let pages: HTMLElement[] = [];
  /** Characters of text before each page, to keep the reading position across layouts. */
  let pageStarts: number[] = [];
  let textLength = 1;
  let current = 1;

  /** Where the reader is, as a share of the text (0 = start), for progress and re-layouts. */
  const position = () => pageStarts[current - 1] / textLength;
  const pageAt = (share: number) => {
    const char = share * textLength;
    let page = 1;
    pageStarts.forEach((start, i) => {
      if (start <= char + 0.5) page = i + 1;
    });
    return page;
  };

  function layout() {
    const width = pagesEl.clientWidth;
    if (width === 0) return;
    const keep = pages.length > 0 ? position() : null;

    measure.style.width = `${width}px`;
    paper!.append(measure);
    const lineHeight = parseFloat(getComputedStyle(measure).lineHeight) || 21 * 1.75;
    const maxHeight = Math.floor(lineHeight * LINES_PER_PAGE);
    const laidOut = paginate(blocks, measure, maxHeight);
    measure.remove();

    pages = laidOut.map((content, i) => {
      const page = document.createElement('section');
      page.className = 'book-page is-paged';
      page.dataset.page = String(i + 1);
      page.setAttribute('aria-label', `Página ${i + 1} de ${laidOut.length}`);
      page.append(...content);
      return page;
    });
    pageStarts = [];
    let chars = 0;
    for (const page of pages) {
      pageStarts.push(chars);
      chars += (page.textContent ?? '').length;
    }
    textLength = Math.max(1, chars);

    pagesEl.style.setProperty('--page-height', `${maxHeight}px`);
    pagesEl.replaceChildren(...pages);
    if (keep !== null) current = pageAt(keep);
    current = Math.min(Math.max(1, current), pages.length);
    renderPage();
  }

  function saveProgress() {
    try {
      const all = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}');
      all[slug] = {
        page: current,
        total: pages.length,
        position: position(),
        updatedAt: Date.now(),
      };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
    } catch {
      // Storage unavailable: progress is not kept.
    }
  }

  function savedPosition(): number | null {
    try {
      const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}')[slug];
      // Resume where the reader stopped, unless they finished the book.
      if (saved && typeof saved.position === 'number' && saved.page < saved.total) {
        return saved.position;
      }
    } catch {
      // Storage unavailable.
    }
    return null;
  }

  function renderPage() {
    const total = pages.length;
    pages.forEach((page, i) => (page.hidden = i !== current - 1));
    label.textContent = `Página ${current} de ${total}`;
    fill.style.width = `${(current / total) * 100}%`;
    progressbar.setAttribute('aria-valuemax', String(total));
    progressbar.setAttribute('aria-valuenow', String(current));
    progressbar.setAttribute('aria-valuetext', `Página ${current} de ${total}`);
    // aria-disabled (not disabled) keeps keyboard focus on the arrow at the first/last page.
    prevButton.setAttribute('aria-disabled', String(current === 1));
    nextButton.setAttribute('aria-disabled', String(current === total));
  }

  function writeHash() {
    const url = new URL(location.href);
    url.hash = current === 1 ? '' : `pagina-${current}`;
    history.replaceState(history.state, '', url);
  }

  function goTo(page: number) {
    if (page < 1 || page > pages.length || page === current) return;
    current = page;
    renderPage();
    writeHash();
    saveProgress();
    // Bring the top of the paper back into view for the new page.
    if (paper!.getBoundingClientRect().top < 0) {
      paper!.scrollIntoView({ block: 'start', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    }
  }

  prevButton.addEventListener('click', () => goTo(current - 1));
  nextButton.addEventListener('click', () => goTo(current + 1));

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, select, [contenteditable]')) return;
    if (event.key === 'ArrowLeft') goTo(current - 1);
    if (event.key === 'ArrowRight') goTo(current + 1);
  });

  /** Lays the book out again after a change that moves the text (settings, width). */
  function relayout() {
    layout();
    writeHash();
    saveProgress();
  }

  // Lay out once the fonts are in, so the measurements are right.
  document.fonts.ready.then(() => {
    layout();
    const fromHash = location.hash.match(/^#pagina-(\d+)$/);
    const saved = savedPosition();
    if (fromHash) current = Math.min(Math.max(1, Number(fromHash[1])), pages.length);
    else if (saved !== null) current = pageAt(saved);
    renderPage();
    saveProgress();

    let lastWidth = pagesEl.clientWidth;
    let resizeTimer: number | undefined;
    new ResizeObserver(() => {
      if (pagesEl.clientWidth === lastWidth) return;
      lastWidth = pagesEl.clientWidth;
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(relayout, 150);
    }).observe(pagesEl);
  });

  // ---- Reading settings ----

  let settings = loadSettings();

  function applySettings() {
    paper!.dataset.paper = settings.paper;
    paper!.dataset.font = settings.font;
    paper!.dataset.leading = settings.leading;
    paper!.style.setProperty('--reader-size', `${settings.size}px`);

    for (const value of document.querySelectorAll('[data-size-value]')) {
      value.textContent = `${settings.size}px`;
    }
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-size-step]')) {
      const step = Number(button.dataset.sizeStep);
      const atLimit = step < 0 ? settings.size <= SIZE_MIN : settings.size >= SIZE_MAX;
      button.setAttribute('aria-disabled', String(atLimit));
    }
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-set]')) {
      const key = button.dataset.set as keyof Omit<ReadingSettings, 'size'>;
      button.setAttribute('aria-pressed', String(settings[key] === button.dataset.value));
    }
  }

  function updateSettings(change: Partial<ReadingSettings>) {
    settings = { ...settings, ...change };
    applySettings();
    saveSettings(settings);
    // Size, font and line spacing change how much text fits on a page.
    if (pages.length > 0 && !('paper' in change)) relayout();
  }

  const VALID = {
    paper: PAPERS.map((p) => p.key as string),
    font: READING_FONTS.map((f) => f.key as string),
    leading: LEADINGS.map((l) => l.key as string),
  };

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-size-step]')) {
    button.addEventListener('click', () => {
      const size = settings.size + Number(button.dataset.sizeStep);
      if (size >= SIZE_MIN && size <= SIZE_MAX) updateSettings({ size });
    });
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-set]')) {
    button.addEventListener('click', () => {
      const key = button.dataset.set as keyof typeof VALID;
      const value = button.dataset.value ?? '';
      if (VALID[key]?.includes(value)) updateSettings({ [key]: value } as Partial<ReadingSettings>);
    });
  }

  applySettings();

  // ---- Settings panel (tablet and phones) ----

  const panel = document.querySelector<HTMLElement>('[data-settings-panel]');
  const toggles = Array.from(
    document.querySelectorAll<HTMLButtonElement>('[data-settings-toggle]'),
  );
  const closeButton = panel?.querySelector<HTMLButtonElement>('[data-settings-close]');
  let opener: HTMLButtonElement | null = null;

  function setPanel(open: boolean, trigger?: HTMLButtonElement) {
    if (!panel) return;
    panel.hidden = !open;
    reader!.classList.toggle('settings-open', open);
    for (const toggle of toggles) toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      opener = trigger ?? null;
      closeButton?.focus();
    } else {
      opener?.focus();
      opener = null;
    }
  }

  for (const toggle of toggles) {
    toggle.addEventListener('click', () => setPanel(panel?.hidden === true, toggle));
  }
  closeButton?.addEventListener('click', () => setPanel(false));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && panel && !panel.hidden) setPanel(false);
  });
}
