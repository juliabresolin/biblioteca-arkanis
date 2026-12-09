/*
  "A estante" behaviour (markup and styles in src/components/home/Shelf.astro):
  search, filters by collection and letter, sorting and "Carregar mais livros".
  Every book is already in the page; this script only hides, orders and decorates
  the cards. The state is kept in the URL (?q=, ?colecao=, ?letra=, ?ordem=).
*/
import { compareKeys } from '@/lib/sort';
import {
  excerptAround,
  excerptStart,
  fold,
  normalizeQuery,
  type Excerpt,
  type SearchIndexEntry,
} from '@/lib/search';

type Sort = 'titulo' | 'recentes' | 'autor';
const SORTS: Sort[] = ['titulo', 'recentes', 'autor'];

const SEARCH_INDEX_URL = '/search-index.json';
const SEARCH_DEBOUNCE_MS = 150;
// The books are already in the page; a short pause shows the "Carregando" state
// so the new books don't just pop in.
const LOADING_MS = 600;

interface Book {
  item: HTMLLIElement;
  titleText: string;
  authorText: string;
  foldedTitle: string;
  foldedAuthor: string;
  titleEl: HTMLElement;
  authorEl: HTMLElement | null;
  excerptEl: HTMLElement;
  text?: string;
  foldedText?: string;
  /** Has highlights or an excerpt to clear. */
  decorated: boolean;
}

const shelf = document.querySelector<HTMLElement>('[data-shelf]');

if (shelf) {
  // Books per page: four rows of the grid on each layout (keep in sync with the CSS).
  const pageSize = matchMedia('(min-width: 1024px)').matches
    ? 24
    : matchMedia('(min-width: 600px)').matches
      ? 16
      : 12;

  const list = shelf.querySelector<HTMLUListElement>('[data-list]')!;
  const items = Array.from(list.children) as HTMLLIElement[];
  const chips = Array.from(shelf.querySelectorAll<HTMLButtonElement>('[data-filter-collection]'));
  const letters = Array.from(shelf.querySelectorAll<HTMLButtonElement>('[data-filter-letter]'));
  const sortSelect = shelf.querySelector<HTMLSelectElement>('[data-sort]')!;
  const empty = shelf.querySelector<HTMLElement>('[data-empty]')!;
  const emptyMessage = shelf.querySelector<HTMLElement>('[data-empty-message]')!;
  const clearButton = shelf.querySelector<HTMLButtonElement>('[data-clear]')!;
  const moreArea = shelf.querySelector<HTMLElement>('[data-more-area]')!;
  const showing = shelf.querySelector<HTMLElement>('[data-showing]')!;
  const moreButton = shelf.querySelector<HTMLButtonElement>('[data-more]')!;

  // The search field lives in the hero (a GET form to /?q=…#estante).
  const searchInput = document.querySelector<HTMLInputElement>('#busca');
  const searchForm = searchInput?.form ?? null;

  const books = new Map<HTMLLIElement, Book>();
  const booksById = new Map<string, Book>();
  for (const item of items) {
    const titleEl = item.querySelector<HTMLElement>('[data-title-text]')!;
    const authorEl = item.querySelector<HTMLElement>('[data-author-name]');
    const book: Book = {
      item,
      titleEl,
      authorEl,
      excerptEl: item.querySelector<HTMLElement>('[data-excerpt]')!,
      titleText: titleEl.textContent ?? '',
      authorText: authorEl?.textContent ?? '',
      foldedTitle: fold(titleEl.textContent ?? ''),
      foldedAuthor: fold(authorEl?.textContent ?? ''),
      decorated: false,
    };
    books.set(item, book);
    booksById.set(item.dataset.id ?? '', book);
  }

  // ---- State ----

  const collections = new Set(chips.map((c) => c.dataset.filterCollection));
  const params = new URLSearchParams(location.search);
  const fromUrl = {
    query: params.get('q') ?? '',
    collection: params.get('colecao') ?? '',
    letter: (params.get('letra') ?? '').toUpperCase(),
    sort: params.get('ordem') as Sort,
  };

  const state = {
    query: fromUrl.query.trim(),
    collection: collections.has(fromUrl.collection) ? fromUrl.collection : 'todos',
    letter: /^[A-Z]$/.test(fromUrl.letter) ? fromUrl.letter : '',
    sort: SORTS.includes(fromUrl.sort) ? fromUrl.sort : ('titulo' as Sort),
    limit: pageSize,
  };

  // ---- Search index (loaded on first use) ----

  let indexPromise: Promise<void> | undefined;
  function loadIndex(): Promise<void> {
    indexPromise ??= fetch(SEARCH_INDEX_URL)
      .then((response) => {
        if (!response.ok) throw new Error(`search index: ${response.status}`);
        return response.json() as Promise<SearchIndexEntry[]>;
      })
      .then((entries) => {
        for (const { id, text } of entries) {
          const book = booksById.get(id);
          if (!book) continue;
          book.text = text;
          book.foldedText = fold(text);
        }
      })
      .catch((error) => {
        // Without the index, search still works on titles and authors.
        console.error(error);
        indexPromise = undefined;
      });
    return indexPromise;
  }

  // ---- Sorting ----

  const byTitle = (a: HTMLElement, b: HTMLElement) =>
    compareKeys(a.dataset.title ?? '', b.dataset.title ?? '');

  const comparators: Record<Sort, (a: HTMLElement, b: HTMLElement) => number> = {
    titulo: byTitle,
    recentes: (a, b) =>
      (b.dataset.added ?? '').localeCompare(a.dataset.added ?? '') || byTitle(a, b),
    autor: (a, b) => compareKeys(a.dataset.author ?? '', b.dataset.author ?? '') || byTitle(a, b),
  };

  let sortedBy: Sort = 'titulo';
  function sortItems() {
    if (sortedBy === state.sort) return;
    items.sort(comparators[state.sort]);
    list.append(...items);
    sortedBy = state.sort;
  }

  // ---- Highlighting ----

  /** Puts `text` in `el`, with the part from `start` (length `length`) in a <mark>. */
  function setHighlighted(el: HTMLElement, text: string, start: number, length: number) {
    if (start < 0 || length === 0) {
      el.textContent = text;
      return;
    }
    const mark = document.createElement('mark');
    mark.textContent = text.slice(start, start + length);
    el.replaceChildren(text.slice(0, start), mark, text.slice(start + length));
  }

  function setExcerpt(el: HTMLElement, excerpt: Excerpt | null) {
    if (!excerpt) {
      el.hidden = true;
      el.replaceChildren();
      return;
    }
    const parts: (string | HTMLElement)[] = [excerpt.before];
    if (excerpt.hit) {
      const mark = document.createElement('mark');
      mark.textContent = excerpt.hit;
      parts.push(mark, excerpt.after);
    }
    el.replaceChildren(...parts);
    el.hidden = false;
  }

  function decorate(book: Book, query: string) {
    if (!query) {
      setHighlighted(book.titleEl, book.titleText, -1, 0);
      if (book.authorEl) setHighlighted(book.authorEl, book.authorText, -1, 0);
      setExcerpt(book.excerptEl, null);
      return;
    }
    setHighlighted(book.titleEl, book.titleText, book.foldedTitle.indexOf(query), query.length);
    if (book.authorEl) {
      setHighlighted(
        book.authorEl,
        book.authorText,
        book.foldedAuthor.indexOf(query),
        query.length,
      );
    }
    const text = book.text ?? '';
    setExcerpt(
      book.excerptEl,
      text ? (excerptAround(text, book.foldedText ?? '', query) ?? excerptStart(text)) : null,
    );
  }

  const matchesQuery = (book: Book, query: string) =>
    !query ||
    book.foldedTitle.includes(query) ||
    book.foldedAuthor.includes(query) ||
    (book.foldedText?.includes(query) ?? false);

  // ---- Rendering ----

  function writeUrl() {
    const url = new URL(location.href);
    const set = (key: string, value: string, fallback: string) =>
      value === fallback ? url.searchParams.delete(key) : url.searchParams.set(key, value);
    set('q', state.query, '');
    set('colecao', state.collection, 'todos');
    set('letra', state.letter.toLowerCase(), '');
    set('ordem', state.sort, 'titulo');
    history.replaceState(history.state, '', url);
  }

  function render() {
    sortItems();
    const query = normalizeQuery(state.query);

    const inCollection = items.filter(
      (item) => state.collection === 'todos' || item.dataset.collection === state.collection,
    );
    const matched = inCollection.filter(
      (item) =>
        (!state.letter || item.dataset.letter === state.letter) &&
        matchesQuery(books.get(item)!, query),
    );
    const visible = new Set(matched.slice(0, state.limit));
    for (const item of items) {
      const book = books.get(item)!;
      const show = visible.has(item);
      item.hidden = !show;
      if ((show && query) || book.decorated) decorate(book, show ? query : '');
      book.decorated = show && query !== '';
    }

    shelf!.classList.toggle('is-searching', query !== '');

    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(chip.dataset.filterCollection === state.collection));
    }
    const lettersInCollection = new Set(inCollection.map((item) => item.dataset.letter));
    for (const button of letters) {
      const letter = button.dataset.filterLetter ?? '';
      const pressed = letter === state.letter;
      button.setAttribute('aria-pressed', String(pressed));
      button.disabled = !pressed && letter !== '' && !lettersInCollection.has(letter);
    }
    sortSelect.value = state.sort;
    if (searchInput && document.activeElement !== searchInput) searchInput.value = state.query;

    empty.hidden = matched.length > 0;
    emptyMessage.textContent = query
      ? `Nenhum resultado para “${state.query}” nesta realidade. Tente outra palavra, outra coleção ou outra letra.`
      : 'Nenhum resultado encontrado nesta realidade. Tente outra coleção ou outra letra.';
    clearButton.textContent = query ? 'Limpar busca e filtros' : 'Limpar filtros';

    moreArea.hidden = matched.length === 0;
    moreButton.hidden = matched.length <= state.limit;
    const noun = matched.length === 1 ? 'livro' : 'livros';
    showing.textContent = query
      ? `Mostrando ${visible.size} de ${matched.length} ${noun} para “${state.query}”`
      : `Mostrando ${visible.size} de ${matched.length} ${noun}`;
    return matched;
  }

  function update(change: Partial<typeof state>) {
    cancelLoading();
    Object.assign(state, { limit: pageSize }, change);
    render();
    writeUrl();
  }

  // ---- Search ----

  let searchToken = 0;
  async function search(query: string) {
    const token = ++searchToken;
    if (query.trim()) {
      shelf!.setAttribute('aria-busy', 'true');
      await loadIndex();
      shelf!.removeAttribute('aria-busy');
    }
    // A newer search started while the index was loading.
    if (token !== searchToken) return;
    update({ query: query.trim() });
  }

  if (searchInput && searchForm) {
    let debounce: number | undefined;
    // Start loading the index as soon as the reader shows intent to search.
    searchInput.addEventListener('focus', () => void loadIndex(), { once: true });
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = window.setTimeout(() => void search(searchInput.value), SEARCH_DEBOUNCE_MS);
    });
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      clearTimeout(debounce);
      void search(searchInput.value);
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      shelf.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });
  }

  // ---- Filters and sorting ----

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const collection = chip.dataset.filterCollection ?? 'todos';
      // Keep the letter only if the new collection has books with it.
      const keepLetter = items.some(
        (item) =>
          item.dataset.letter === state.letter &&
          (collection === 'todos' || item.dataset.collection === collection),
      );
      update({ collection, letter: keepLetter ? state.letter : '' });
    });
  }
  for (const button of letters) {
    button.addEventListener('click', () => update({ letter: button.dataset.filterLetter ?? '' }));
  }
  sortSelect.addEventListener('change', () => update({ sort: sortSelect.value as Sort }));
  clearButton.addEventListener('click', () => {
    searchToken++;
    if (searchInput) searchInput.value = '';
    update({ query: '', collection: 'todos', letter: '' });
    chips[0].focus();
  });

  // ---- Load more ----

  let loadingTimer: number | undefined;

  function setLoading(loading: boolean) {
    moreButton.setAttribute('aria-busy', String(loading));
  }

  function cancelLoading() {
    clearTimeout(loadingTimer);
    loadingTimer = undefined;
    setLoading(false);
  }

  moreButton.addEventListener('click', () => {
    if (loadingTimer !== undefined) return;
    setLoading(true);
    loadingTimer = window.setTimeout(() => {
      loadingTimer = undefined;
      setLoading(false);
      const firstNew = state.limit;
      state.limit += pageSize;
      const matched = render();
      // Move focus to the first book that just appeared, so keyboard users continue from there.
      matched[firstNew]?.querySelector('a')?.focus();
    }, LOADING_MS);
  });

  // ---- Fades on rows that scroll sideways ----

  for (const scroller of shelf.querySelectorAll<HTMLElement>('[data-scroller]')) {
    const track = scroller.firstElementChild as HTMLElement;
    const updateFades = () => {
      const max = track.scrollWidth - track.clientWidth;
      scroller.toggleAttribute('data-scroll-start', track.scrollLeft > 1);
      scroller.toggleAttribute('data-scroll-end', track.scrollLeft < max - 1);
    };
    track.addEventListener('scroll', updateFades, { passive: true });
    new ResizeObserver(updateFades).observe(track);
  }

  // ---- Start ----

  render();
  shelf.classList.add('is-ready');
  if (state.query) void search(state.query);
}
