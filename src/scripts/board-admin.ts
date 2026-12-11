/*
  Admin board (/painel/admin): loads /api/admin/items, lets cards be dragged between
  columns (SortableJS; saved with /api/admin/order; dropped into Concluídos a card is
  published) and opens a drawer with everything about a card: stage (Na fila, Em revisão,
  Em transcrição, Publicado or Recusado), reject reason, screenshots, fields, book link, Markdown for a new
  book and the history. Every change goes through the Worker (server/board.ts), which
  checks the Cloudflare Access token. Submitted text is only ever set with textContent.
*/
import Sortable from 'sortablejs';
import { REPORT_TYPES, type BoardColumn, type BoardStage } from '@/data/board';
import { collectionByKey, type CollectionKey } from '@/data/collections';
import { fillCard, formatDate, stageOf, tagOf, type Card } from './board-shared';

interface AdminCard extends Card {
  fields: Record<string, string | number | null>;
  hidden: boolean;
  updatedAt: string | null;
  history: { from: BoardStage | null; to: BoardStage; at: string; by: string | null }[];
  checklist: string[];
}

const page = document.querySelector<HTMLElement>('[data-admin-page]');
const drawer = document.querySelector<HTMLDialogElement>('[data-drawer]');

const q = <T extends HTMLElement>(selector: string) => drawer!.querySelector<T>(selector)!;

if (page && drawer) {
  const board = page.querySelector<HTMLElement>('[data-board]')!;
  const status = page.querySelector<HTMLElement>('[data-board-status]')!;
  let cards: AdminCard[] = [];
  let lastDragEnd = 0;

  // Drawer state
  let current: AdminCard | null = null;
  let chosen: BoardStage = 'fila';
  let shot = 1;
  let clearArmed = false;
  let deleteArmed = false;

  const find = (kind: string, id: string) => cards.find((c) => c.kind === kind && c.id === id);

  async function api(path: string, init?: RequestInit) {
    const response = await fetch(path, {
      ...init,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      credentials: 'same-origin',
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    if (!response.ok)
      throw Object.assign(new Error(body.error ?? String(response.status)), {
        status: response.status,
      });
    return body;
  }

  /* Board */

  function render() {
    for (const column of board.querySelectorAll<HTMLElement>('[data-column]')) {
      const list = column.querySelector<HTMLElement>('[data-cards]')!;
      const shown = cards.filter((card) => card.column === column.dataset.column);
      list.replaceChildren(
        ...shown.map((card) => {
          const item = document.createElement('li');
          item.dataset.kind = card.kind;
          item.dataset.id = card.id;
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'card card-button';
          button.setAttribute('aria-label', `Abrir “${card.title}”`);
          fillCard(button, card, { withLink: false, heading: false });
          // The forms promise the contact is deleted once the item is closed.
          if (card.column === 'concluido' && card.fields.contato) {
            const flag = document.createElement('span');
            flag.className = 'card-hidden-flag';
            flag.textContent = 'Contato ainda guardado';
            button.append(flag);
          }
          if (card.hidden) {
            const flag = document.createElement('span');
            flag.className = 'card-hidden-flag';
            flag.textContent = 'Oculto do painel público';
            button.append(flag);
          }
          button.addEventListener('click', () => {
            // A drop also fires a click; only a real click opens the card.
            if (Date.now() - lastDragEnd < 300) return;
            openDrawer(card);
          });
          item.append(button);
          return item;
        }),
      );
      column.querySelector<HTMLElement>('[data-count]')!.textContent = String(shown.length);
      column.querySelector<HTMLElement>('[data-empty]')!.hidden = shown.length > 0;
    }
  }

  async function load() {
    try {
      const data = (await api('/api/admin/items')) as { cards: AdminCard[] };
      cards = data.cards;
      render();
      status.hidden = true;
      board.hidden = false;
      if (current) {
        const fresh = find(current.kind, current.id);
        if (fresh) current = fresh;
      }
    } catch (error) {
      const code = (error as { status?: number }).status;
      status.hidden = false;
      board.hidden = true;
      status.textContent =
        code === 403
          ? 'Você não tem acesso a esta página. Entre com o e-mail autorizado no login do Cloudflare Access.'
          : 'Não foi possível carregar o painel agora. Recarregue a página para tentar de novo.';
    }
  }

  for (const list of board.querySelectorAll<HTMLElement>('[data-cards]')) {
    Sortable.create(list, {
      group: 'board',
      animation: 150,
      ghostClass: 'card-ghost',
      chosenClass: 'card-chosen',
      delay: 150,
      delayOnTouchOnly: true,
      onEnd: async (event) => {
        lastDragEnd = Date.now();
        if (event.from === event.to && event.oldIndex === event.newIndex) return;
        const target = event.to.dataset.columnKey as BoardColumn;
        const item = event.item as HTMLElement;
        const card = find(item.dataset.kind!, item.dataset.id!);
        if (!card) return;

        const items = Array.from(event.to.children, (li) => ({
          kind: (li as HTMLElement).dataset.kind,
          id: (li as HTMLElement).dataset.id,
        }));
        status.hidden = false;
        status.textContent = 'Salvando…';
        try {
          await api('/api/admin/order', {
            method: 'POST',
            body: JSON.stringify({ column: target, items }),
          });
          status.hidden = true;
        } catch {
          status.textContent = 'Não foi possível mover o card. Ele voltou para onde estava.';
        }
        await load();
      },
    });
  }

  /* Drawer */

  function showMessage(text: string, isError = false) {
    const message = q('[data-d-message]');
    message.textContent = text;
    message.classList.toggle('is-error', isError);
  }

  function setStage(stage: BoardStage) {
    chosen = stage;
    for (const button of drawer!.querySelectorAll<HTMLButtonElement>('[data-d-stage]')) {
      button.setAttribute('aria-pressed', String(button.dataset.dStage === stage));
    }
    q('[data-d-reason-wrap]').hidden = stage !== 'recusado';
  }

  function showShot(n: number) {
    if (!current) return;
    shot = n;
    const url = `/api/admin/prints/${current.kind}/${current.id}/${n}`;
    const image = q<HTMLImageElement>('[data-d-image]');
    image.src = url;
    image.alt = `Print ${n} de ${current.prints} de “${current.title}”`;
    q('[data-d-count]').textContent = `Print ${n} de ${current.prints} · clique para ampliar`;
    if (lightbox?.open) lightboxShow();
    for (const thumb of drawer!.querySelectorAll<HTMLButtonElement>('[data-d-thumbs] button')) {
      thumb.setAttribute('aria-current', String(Number(thumb.dataset.n) === n));
    }
  }

  function detailRows(card: AdminCard): [string, string][] {
    const f = card.fields;
    const text = (value: unknown, fallback = '—') =>
      typeof value === 'string' && value.trim() ? value : fallback;
    if (card.kind === 'livro') {
      const collection = collectionByKey[f.colecao as CollectionKey];
      const rows: [string, string][] = [
        ['Título', text(f.titulo)],
        ['Autor', text(f.autor)],
        ['Coleção', collection ? collection.label : 'Não sei'],
        ['Onde aparece', text(f.onde)],
        ['Créditos', text(f.nome)],
      ];
      if (text(f.texto, '') !== '') rows.push(['Texto enviado', String(f.texto)]);
      return rows;
    }
    const type = REPORT_TYPES.find((t) => t.value === f.tipo);
    const rows: [string, string][] = [
      ['Tipo', type ? type.label : text(f.tipo)],
      ['Livro', text(f.livro)],
    ];
    if (text(f.livro_slug, '') !== '') rows.push(['Página', `/livros/${f.livro_slug}`]);
    rows.push(['O que está errado', text(f.descricao)]);
    return rows;
  }

  function fillDetails(card: AdminCard) {
    const list = q('[data-d-details]');
    list.replaceChildren();
    for (const [label, value] of detailRows(card)) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      if (label === 'Página') {
        const link = document.createElement('a');
        link.href = value;
        link.textContent = value;
        link.target = '_blank';
        dd.append(link);
      } else dd.textContent = value;
      list.append(dt, dd);
    }
    const contact = typeof card.fields.contato === 'string' ? card.fields.contato : '';
    const dt = document.createElement('dt');
    dt.textContent = 'Contato';
    const dd = document.createElement('dd');
    dd.textContent = contact || 'Não deixou contato';
    if (contact) {
      const tag = document.createElement('span');
      tag.className = 'private-tag';
      tag.textContent = 'PRIVADO';
      dd.append(tag);
    }
    list.append(dt, dd);
    const clear = q<HTMLButtonElement>('[data-d-clear-contact]');
    q('[data-d-contact-actions]').hidden = !contact;
    clear.textContent = 'Apagar contato';
    clearArmed = false;
  }

  /* Review checklist (new books only): each box is saved as soon as it changes. */

  const checks = () => Array.from(drawer!.querySelectorAll<HTMLInputElement>('[data-d-check]'));

  function countChecklist() {
    const done = checks().filter((box) => box.checked).length;
    q('[data-d-checklist-count]').textContent = `(${done} de ${checks().length})`;
  }

  function fillChecklist(card: AdminCard) {
    q('[data-d-checklist]').hidden = card.kind !== 'livro';
    for (const box of checks()) box.checked = card.checklist.includes(box.dataset.dCheck!);
    countChecklist();
  }

  for (const box of checks()) {
    box.addEventListener('change', async () => {
      if (!current) return;
      countChecklist();
      const keys = checks()
        .filter((b) => b.checked)
        .map((b) => b.dataset.dCheck!);
      const card = current;
      try {
        await api(`/api/admin/items/${card.kind}/${card.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ checklist: keys }),
        });
        card.checklist = keys;
      } catch {
        box.checked = !box.checked;
        countChecklist();
        showMessage('Não foi possível salvar o checklist. Tente de novo.', true);
      }
    });
  }

  function fillHistory(card: AdminCard) {
    const list = q('[data-d-history]');
    const items = [...card.history].reverse().map((entry) => {
      const li = document.createElement('li');
      const from = entry.from ? stageOf(entry.from).label : '—';
      const who = entry.by ? ` · por ${entry.by}` : '';
      li.textContent = `${formatDate(entry.at, true)} · ${from} → ${stageOf(entry.to).label}${who}`;
      return li;
    });
    const sent = document.createElement('li');
    sent.textContent = `${formatDate(card.createdAt, true)} · Enviado pelo formulário`;
    list.replaceChildren(...items, sent);
  }

  function openDrawer(card: AdminCard, stage: BoardStage = card.stage) {
    current = card;
    const tag = tagOf(card);
    const tagEl = q('[data-d-tag]');
    tagEl.textContent = tag.label;
    tagEl.style.setProperty('--tag-color', tag.color);
    q('[data-d-title]').textContent = card.title;
    q('[data-d-sent]').textContent = `Enviado em ${formatDate(card.createdAt, true)}`;

    setStage(stage);
    q<HTMLInputElement>('[data-d-hidden]').checked = card.hidden;
    q<HTMLTextAreaElement>('[data-d-reason]').value = card.rejectReason;

    const prints = q('[data-d-prints]');
    prints.hidden = card.prints === 0;
    q('[data-d-thumbs]').replaceChildren(
      ...Array.from({ length: card.prints }, (_, i) => {
        const li = document.createElement('li');
        const button = document.createElement('button');
        button.type = 'button';
        button.dataset.n = String(i + 1);
        button.setAttribute('aria-label', `Print ${i + 1}`);
        const img = document.createElement('img');
        img.src = `/api/admin/prints/${card.kind}/${card.id}/${i + 1}`;
        img.alt = '';
        img.loading = 'lazy';
        button.append(img);
        button.addEventListener('click', () => showShot(i + 1));
        li.append(button);
        return li;
      }),
    );
    if (card.prints > 0) showShot(1);

    fillDetails(card);

    const link = q<HTMLInputElement>('[data-d-link]');
    link.value = card.link;
    link.placeholder =
      card.kind === 'problema' && card.fields.livro_slug
        ? `/livros/${card.fields.livro_slug}`
        : `/livros/${slugify(card.title)}`;
    q('[data-d-link-label]').textContent =
      card.kind === 'livro' ? 'Link do livro publicado' : 'Link da correção';
    q('[data-d-link-hint]').textContent =
      card.kind === 'livro'
        ? 'Vira o botão “Ler o livro” quando o card estiver como Publicado. Use um endereço do site, como /livros/nome-do-livro.'
        : 'Vira o botão “Ver a correção” quando o card estiver como Publicado.';
    q('[data-d-markdown]').hidden = card.kind !== 'livro';

    fillChecklist(card);
    fillHistory(card);
    deleteArmed = false;
    q('[data-d-delete]').textContent = 'Excluir card';
    showMessage('');
    if (!drawer!.open) drawer!.showModal();
  }

  for (const button of drawer.querySelectorAll<HTMLButtonElement>('[data-d-stage]')) {
    button.addEventListener('click', () => {
      setStage(button.dataset.dStage as BoardStage);
      if (chosen === 'recusado') q<HTMLTextAreaElement>('[data-d-reason]').focus();
    });
  }
  q('[data-d-prev]').addEventListener('click', () => {
    if (current) showShot(shot === 1 ? current.prints : shot - 1);
  });
  q('[data-d-next]').addEventListener('click', () => {
    if (current) showShot(shot === current.prints ? 1 : shot + 1);
  });
  q('[data-d-close]').addEventListener('click', () => drawer.close());

  /* Screenshot zoom (lightbox), on top of the drawer */

  const lightbox = document.querySelector<HTMLDialogElement>('[data-lightbox]');
  const lb = <T extends HTMLElement>(selector: string) => lightbox!.querySelector<T>(selector)!;
  const MIN_ZOOM = 1;
  const MAX_ZOOM = 8;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchStart: { distance: number; zoom: number } | null = null;

  function applyZoom() {
    const image = lb<HTMLImageElement>('[data-lb-image]');
    if (zoom <= MIN_ZOOM) {
      zoom = MIN_ZOOM;
      panX = 0;
      panY = 0;
    }
    image.style.transform = `translate(${panX}px, ${panY}px) scale(${zoom})`;
    image.classList.toggle('is-zoomed', zoom > MIN_ZOOM);
    lb('[data-lb-zoom]').textContent = `${Math.round(zoom * 100)}%`;
  }

  /** Zooms to `next`, keeping the point (x, y) of the stage (from its center) in place. */
  function zoomAt(next: number, x = 0, y = 0) {
    const target = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next));
    panX = x - ((x - panX) * target) / zoom;
    panY = y - ((y - panY) * target) / zoom;
    zoom = target;
    applyZoom();
  }

  function fromCenter(event: { clientX: number; clientY: number }) {
    const box = lb('[data-lb-stage]').getBoundingClientRect();
    return {
      x: event.clientX - (box.left + box.width / 2),
      y: event.clientY - (box.top + box.height / 2),
    };
  }

  function lightboxShow() {
    if (!current || !lightbox) return;
    const image = lb<HTMLImageElement>('[data-lb-image]');
    image.src = `/api/admin/prints/${current.kind}/${current.id}/${shot}`;
    image.alt = `Print ${shot} de ${current.prints} de “${current.title}”`;
    lb('[data-lb-count]').textContent = `Print ${shot} de ${current.prints}`;
    const several = current.prints > 1;
    lb('[data-lb-prev]').hidden = !several;
    lb('[data-lb-next]').hidden = !several;
    zoom = 1;
    applyZoom();
  }

  if (lightbox) {
    const stage = lb('[data-lb-stage]');
    q('[data-d-open]').addEventListener('click', () => {
      lightboxShow();
      lightbox.showModal();
    });
    lb('[data-lb-close]').addEventListener('click', () => lightbox.close());
    lb('[data-lb-in]').addEventListener('click', () => zoomAt(zoom * 1.5));
    lb('[data-lb-out]').addEventListener('click', () => zoomAt(zoom / 1.5));
    lb('[data-lb-fit]').addEventListener('click', () => zoomAt(1));
    lb('[data-lb-prev]').addEventListener('click', () => {
      if (current) showShot(shot === 1 ? current.prints : shot - 1);
    });
    lb('[data-lb-next]').addEventListener('click', () => {
      if (current) showShot(shot === current.prints ? 1 : shot + 1);
    });

    stage.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        const { x, y } = fromCenter(event);
        zoomAt(zoom * (event.deltaY < 0 ? 1.2 : 1 / 1.2), x, y);
      },
      { passive: false },
    );
    stage.addEventListener('dblclick', (event) => {
      // Quick clicks on the arrows are a double click too: those only change the print.
      if ((event.target as HTMLElement).closest('button')) return;
      const { x, y } = fromCenter(event);
      zoomAt(zoom > 1 ? 1 : 2.5, x, y);
    });

    // Drag to pan; two fingers to pinch.
    stage.addEventListener('pointerdown', (event) => {
      if ((event.target as HTMLElement).closest('button')) return;
      stage.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchStart = { distance: Math.hypot(a.x - b.x, a.y - b.y), zoom };
      }
    });
    stage.addEventListener('pointermove', (event) => {
      const last = pointers.get(event.pointerId);
      if (!last) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2 && pinchStart) {
        const [a, b] = [...pointers.values()];
        const middle = fromCenter({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 });
        zoomAt(
          (pinchStart.zoom * Math.hypot(a.x - b.x, a.y - b.y)) / pinchStart.distance,
          middle.x,
          middle.y,
        );
      } else if (pointers.size === 1 && zoom > 1) {
        panX += event.clientX - last.x;
        panY += event.clientY - last.y;
        applyZoom();
      }
    });
    const release = (event: PointerEvent) => {
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinchStart = null;
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);

    lightbox.addEventListener('keydown', (event) => {
      if (event.key === '+' || event.key === '=') zoomAt(zoom * 1.5);
      else if (event.key === '-') zoomAt(zoom / 1.5);
      else if (event.key === '0') zoomAt(1);
      else if (event.key === 'ArrowLeft' && current && current.prints > 1)
        showShot(shot === 1 ? current.prints : shot - 1);
      else if (event.key === 'ArrowRight' && current && current.prints > 1)
        showShot(shot === current.prints ? 1 : shot + 1);
      else return;
      event.preventDefault();
    });
  }
  drawer.addEventListener('close', () => {
    current = null;
  });
  // A click on the backdrop (outside the panel) closes it too.
  drawer.addEventListener('click', (event) => {
    if (event.target === drawer) drawer.close();
  });

  const saveButton = q<HTMLButtonElement>('[data-d-save]');
  saveButton.addEventListener('click', async () => {
    if (!current || saveButton.getAttribute('aria-busy') === 'true') return;
    const reason = q<HTMLTextAreaElement>('[data-d-reason]').value.trim();
    if (chosen === 'recusado' && !reason) {
      showMessage('Escreva o motivo da recusa antes de salvar.', true);
      q<HTMLTextAreaElement>('[data-d-reason]').focus();
      return;
    }
    saveButton.setAttribute('aria-busy', 'true');
    showMessage('Salvando…');
    try {
      await api(`/api/admin/items/${current.kind}/${current.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          stage: chosen,
          rejectReason: reason,
          link: q<HTMLInputElement>('[data-d-link]').value,
          hidden: q<HTMLInputElement>('[data-d-hidden]').checked,
        }),
      });
      await load();
      if (current) openDrawer(current);
      showMessage('Alterações salvas.');
    } catch (error) {
      const code = (error as Error).message;
      showMessage(
        code === 'invalid-link'
          ? 'Esse link não vale: use um endereço do site, como /livros/nome-do-livro.'
          : code === 'reason-required'
            ? 'Escreva o motivo da recusa antes de salvar.'
            : 'Não foi possível salvar. Tente de novo.',
        true,
      );
    } finally {
      saveButton.setAttribute('aria-busy', 'false');
    }
  });

  // Erasing the contact takes two clicks, since it can't be undone.
  const clearButton = q<HTMLButtonElement>('[data-d-clear-contact]');
  clearButton.addEventListener('click', async () => {
    if (!current) return;
    if (!clearArmed) {
      clearArmed = true;
      clearButton.textContent = 'Clique de novo para apagar de vez';
      return;
    }
    try {
      await api(`/api/admin/items/${current.kind}/${current.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ clearContact: true }),
      });
      await load();
      if (current) openDrawer(current);
      showMessage('Contato apagado.');
    } catch {
      showMessage('Não foi possível apagar o contato. Tente de novo.', true);
    }
  });

  // Deleting takes two clicks too: the row, its history and its screenshots are gone for good.
  const deleteButton = q<HTMLButtonElement>('[data-d-delete]');
  deleteButton.addEventListener('click', async () => {
    if (!current || deleteButton.getAttribute('aria-busy') === 'true') return;
    if (!deleteArmed) {
      deleteArmed = true;
      deleteButton.textContent = 'Clique de novo para excluir de vez';
      return;
    }
    deleteButton.setAttribute('aria-busy', 'true');
    const title = current.title;
    try {
      await api(`/api/admin/items/${current.kind}/${current.id}`, { method: 'DELETE' });
      drawer.close();
      await load();
      status.hidden = false;
      status.textContent = `“${title}” foi excluído.`;
      window.setTimeout(() => {
        if (status.textContent?.endsWith('foi excluído.')) status.hidden = true;
      }, 4000);
    } catch {
      showMessage('Não foi possível excluir. Tente de novo.', true);
    } finally {
      deleteButton.setAttribute('aria-busy', 'false');
    }
  });

  q('[data-d-markdown]').addEventListener('click', async () => {
    if (!current) return;
    const markdown = bookMarkdown(current);
    try {
      await navigator.clipboard.writeText(markdown);
      showMessage(`Markdown copiado. Salve como src/content/books/${slugify(current.title)}.md`);
    } catch {
      showMessage('O navegador não deixou copiar. Tente de novo.', true);
    }
  });

  void load();
}

/** "Diário de Moah — Dia 57" → "diario-de-moah-dia-57". */
function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
  A new book file with the frontmatter the library's books use (docs/content.md), in their
  order, ready to paste the transcription under. Fields the submission doesn't answer are
  left blank to fill in; blank optional fields count as not set (src/content.config.ts).
*/
function bookMarkdown(card: AdminCard): string {
  const f = card.fields;
  const value = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : '');
  const text = (v: unknown) => JSON.stringify(value(v));
  const title = value(f.titulo) || card.title;
  const collection = collectionByKey[f.colecao as CollectionKey] ? String(f.colecao) : '';
  return [
    '---',
    `title: ${JSON.stringify(title)}`,
    'subtitle: ""',
    `author: ${text(f.autor)}`,
    `collection: ${collection}`,
    'date: ""',
    `added: ${new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' }).format(new Date())}`,
    'available: true',
    `legacyPath: ${JSON.stringify(slugify(title))}`,
    `contributor: ${text(f.nome)}`,
    '---',
    '',
    // Older submissions may carry a typed text; new ones are transcribed from the prints.
    ...(value(f.texto) ? [value(f.texto), ''] : []),
  ].join('\n');
}
