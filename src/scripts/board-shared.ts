/*
  Shared by the public board (board.ts) and the admin (board-admin.ts): the card data from
  /api/painel or /api/admin/items and how a card is drawn. Everything that comes from a
  submission is set with textContent, never as HTML.
*/
import {
  BOARD_STAGES,
  NEW_BOOK,
  REPORT_TYPES,
  type BoardColumn,
  type BoardStage,
} from '@/data/board';
import { collectionByKey, type CollectionKey } from '@/data/collections';

export interface Card {
  id: string;
  kind: 'livro' | 'problema';
  column: BoardColumn;
  stage: BoardStage;
  createdAt: string;
  prints: number;
  rejectReason: string;
  link: string;
  title: string;
  collection?: string | null;
  by?: string;
  type?: string;
  bookSlug?: string;
}

export const stageOf = (key: string) => BOARD_STAGES.find((s) => s.key === key)!;

export function tagOf(card: Card): { label: string; color: string } {
  if (card.kind === 'livro') return NEW_BOOK;
  const type = REPORT_TYPES.find((t) => t.value === card.type);
  return type ? { label: type.label, color: type.color } : { label: 'Problema', color: '#B7BCC8' };
}

export function whereOf(card: Card): { label: string; color: string } {
  if (card.kind === 'problema') return { label: 'Problema reportado', color: tagOf(card).color };
  const collection = collectionByKey[card.collection as CollectionKey];
  return collection
    ? { label: collection.label, color: collection.color }
    : { label: 'Coleção a definir', color: '#6E6680' };
}

/** "2026-12-10T14:02:00Z" → "10/12" (or "10/12/2026, 14:02" with `full`). */
export function formatDate(iso: string | null | undefined, full = false): string {
  if (!iso) return '';
  const date = new Date(iso.includes('T') ? iso : `${iso.replace(' ', 'T')}Z`);
  if (Number.isNaN(date.getTime())) return '';
  const options: Intl.DateTimeFormatOptions = full
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit' };
  return new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: 'America/Sao_Paulo' }).format(
    date,
  );
}

export const printsLabel = (n: number) =>
  n === 0 ? 'Sem prints' : n === 1 ? '1 print anexado' : `${n} prints anexados`;

const PRINT_ICON =
  '<svg width="14" height="12" viewBox="0 0 7 6" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h7v1H0zM0 5h7v1H0zM0 1h1v4H0zM6 1h1v4H6zM1 4h1v1H1zM2 3h1v1H2zM3 4h1v1H3zM4 2h1v1H4zM5 3h1v1H5z" fill="currentColor"/></svg>';

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/**
 * The inside of a card: tag and date, title, collection, reject reason, prints and credit,
 * and (public only) the link to the book. `root` is the card element to fill.
 */
export function fillCard(
  root: HTMLElement,
  card: Card,
  { withLink, heading }: { withLink: boolean; heading: boolean },
) {
  const tag = tagOf(card);
  const where = whereOf(card);

  const top = el('span', 'card-top');
  const tagEl = el('span', 'card-tag', tag.label);
  tagEl.style.setProperty('--tag-color', tag.color);
  const date = el('time', 'card-date', formatDate(card.createdAt));
  date.dateTime = card.createdAt;
  top.append(tagEl, date);

  const title = el(heading ? 'h3' : 'span', 'card-title', card.title);

  const whereEl = el('span', 'card-where');
  const dot = el('span', 'card-dot');
  dot.style.setProperty('--dot-color', where.color);
  dot.setAttribute('aria-hidden', 'true');
  whereEl.append(dot, where.label);

  root.append(top, title, whereEl);

  // In Concluídos: whether the book was published or rejected.
  if (card.column === 'concluido') {
    const stage = stageOf(card.stage);
    const outcome = el('span', 'card-outcome', stage.label);
    outcome.style.setProperty('--outcome-color', stage.color);
    root.append(outcome);
  }

  if (card.stage === 'recusado' && card.rejectReason) {
    const reason = el('span', 'card-reason');
    reason.append(el('strong', '', 'Motivo da recusa: '), el('span', '', card.rejectReason));
    root.append(reason);
  }

  const meta = el('span', 'card-meta');
  const prints = el('span', 'card-prints');
  prints.innerHTML = PRINT_ICON;
  prints.append(printsLabel(card.prints));
  meta.append(prints);
  if (card.by) meta.append(el('span', '', `Enviado por ${card.by}`));
  root.append(meta);

  if (withLink && card.stage === 'publicado' && card.link.startsWith('/')) {
    const link = el('a', 'card-link', card.kind === 'livro' ? 'Ler o livro ›' : 'Ver a correção ›');
    link.href = card.link;
    root.append(link);
  }
}
