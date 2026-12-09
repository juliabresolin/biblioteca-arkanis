/*
  Reader page behaviour (markup in src/pages/livros/[slug].astro):
  - pages: one at a time, arrows and ←/→ keys, "Página X de Y", XP bar, #pagina-N in the URL;
  - progress saved per book (feeds "Continuar lendo");
  - reading settings (size, paper, font, line spacing), saved and kept in sync across
    the sidebar copy and the panel copy;
  - the settings panel opened from "Ajustes" (tablet) or the Aa button (phones).
  The inline script after the paper already applied the saved settings and opened the
  right page, so nothing jumps when this runs.
*/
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

  const pages = Array.from(paper.querySelectorAll<HTMLElement>('[data-page]'));
  const total = pages.length;
  const label = paper.querySelector<HTMLElement>('[data-page-label]')!;
  const progressbar = paper.querySelector<HTMLElement>('[data-progressbar]')!;
  const fill = paper.querySelector<HTMLElement>('[data-progress-fill]')!;
  const prevButton = paper.querySelector<HTMLButtonElement>('[data-page-prev]')!;
  const nextButton = paper.querySelector<HTMLButtonElement>('[data-page-next]')!;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  let current = Math.min(Math.max(1, Number(paper.dataset.currentPage) || 1), total);

  function saveProgress() {
    try {
      const all = JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}');
      all[slug] = { page: current, total, updatedAt: Date.now() };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(all));
    } catch {
      // Storage unavailable: progress is not kept.
    }
  }

  function renderPage() {
    pages.forEach((page, i) => (page.hidden = i !== current - 1));
    label.textContent = `Página ${current} de ${total}`;
    fill.style.width = `${(current / total) * 100}%`;
    progressbar.setAttribute('aria-valuenow', String(current));
    progressbar.setAttribute('aria-valuetext', `Página ${current} de ${total}`);
    // aria-disabled (not disabled) keeps keyboard focus on the arrow at the first/last page.
    prevButton.setAttribute('aria-disabled', String(current === 1));
    nextButton.setAttribute('aria-disabled', String(current === total));
  }

  function goTo(page: number) {
    if (page < 1 || page > total || page === current) return;
    current = page;
    renderPage();
    const url = new URL(location.href);
    url.hash = current === 1 ? '' : `pagina-${current}`;
    history.replaceState(history.state, '', url);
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

  renderPage();
  saveProgress();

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
