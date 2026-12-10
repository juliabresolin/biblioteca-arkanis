/*
  Public board (/painel): loads /api/painel, fills the four columns and filters by kind
  (all, new books, problems). Without the API (astro dev) or on failure it says so.
*/
import { fillCard, type Card } from './board-shared';

type Filter = 'todos' | 'livro' | 'problema';

const page = document.querySelector<HTMLElement>('[data-board-page]');

if (page) {
  const board = page.querySelector<HTMLElement>('[data-board]')!;
  const status = page.querySelector<HTMLElement>('[data-board-status]')!;
  const chips = Array.from(page.querySelectorAll<HTMLButtonElement>('[data-filter]'));
  let cards: Card[] = [];
  let filter: Filter = 'todos';

  function render() {
    for (const column of board.querySelectorAll<HTMLElement>('[data-column]')) {
      const list = column.querySelector<HTMLElement>('[data-cards]')!;
      const shown = cards.filter(
        (card) =>
          card.column === column.dataset.column && (filter === 'todos' || card.kind === filter),
      );
      list.replaceChildren(
        ...shown.map((card) => {
          const item = document.createElement('li');
          const article = document.createElement('article');
          article.className = 'card';
          fillCard(article, card, { withLink: true, heading: true });
          item.append(article);
          return item;
        }),
      );
      column.querySelector<HTMLElement>('[data-count]')!.textContent = String(shown.length);
      column.querySelector<HTMLElement>('[data-empty]')!.hidden = shown.length > 0;
    }

    for (const chip of chips) {
      const key = chip.dataset.filter as Filter;
      chip.setAttribute('aria-pressed', String(key === filter));
      const n = key === 'todos' ? cards.length : cards.filter((c) => c.kind === key).length;
      chip.querySelector<HTMLElement>('[data-filter-count]')!.textContent = String(n);
    }
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      filter = chip.dataset.filter as Filter;
      render();
    });
  }

  fetch('/api/painel', { headers: { Accept: 'application/json' } })
    .then((response) => {
      if (!response.ok) throw new Error(String(response.status));
      return response.json() as Promise<{ cards: Card[] }>;
    })
    .then((data) => {
      cards = data.cards;
      render();
      status.hidden = true;
      board.hidden = false;
    })
    .catch(() => {
      status.textContent = 'Não foi possível carregar o painel agora. Tente de novo em instantes.';
    });
}
