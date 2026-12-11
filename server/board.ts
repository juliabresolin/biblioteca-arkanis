/*
  The /painel board: books sent through /contribuir (table submissions, "livro") and
  problems reported through /reportar (table reports, "problema"), in four columns:
  Na fila → Em revisão → Em transcrição → Concluídos. A card in Concluídos was either
  published (Publicado) or rejected (Recusado): each card has a "stage" (one of five) and
  the column it sits in follows from it. Stages are stored as the D1 status values below,
  so no table change was needed ("accepted" means: approved, being transcribed).
  - GET  /api/painel                         public cards (no contact, no screenshots)
  - GET  /api/admin/items                    every card with all its fields and history
  - PATCH /api/admin/items/<kind>/<id>       stage, reject reason, book link, hidden, contact,
                                             review checklist (new books)
  - DELETE /api/admin/items/<kind>/<id>      the card, its screenshots and its history, for good
  - POST /api/admin/order                    a column's new order after a drag
  - GET  /api/admin/prints/<kind>/<id>/<n>   one screenshot, from the private R2 bucket
  /api/admin/* answers only to the admin signed in through Cloudflare Access (access.ts).
*/
import { adminEmail } from './access';
import type { Env } from './env';

type Table = 'submissions' | 'reports';
type Kind = 'livro' | 'problema';
export type Stage = 'fila' | 'revisao' | 'transcricao' | 'publicado' | 'recusado';
export type Column = 'fila' | 'revisao' | 'transcricao' | 'concluido';

const TABLE_OF: Record<Kind, Table> = { livro: 'submissions', problema: 'reports' };
const KIND_OF: Record<Table, Kind> = { submissions: 'livro', reports: 'problema' };
const STAGE_OF_STATUS: Record<string, Stage> = {
  new: 'fila',
  reviewing: 'revisao',
  accepted: 'transcricao',
  published: 'publicado',
  rejected: 'recusado',
};
const STATUS_OF: Record<Stage, string> = {
  fila: 'new',
  revisao: 'reviewing',
  transcricao: 'accepted',
  publicado: 'published',
  recusado: 'rejected',
};
const STAGES = Object.keys(STATUS_OF) as Stage[];
const COLUMNS: Column[] = ['fila', 'revisao', 'transcricao', 'concluido'];

const stageOf = (status: unknown): Stage => STAGE_OF_STATUS[String(status)] ?? 'fila';
const columnOf = (stage: Stage): Column =>
  stage === 'publicado' || stage === 'recusado' ? 'concluido' : stage;

// Keys of the review checklist of a new book (REVIEW_CHECKLIST in src/data/board.ts).
const CHECKLIST_KEYS = ['link', 'momento', 'completo', 'informacoes', 'repetido'];

function parseChecklist(value: unknown): string[] {
  try {
    const keys = JSON.parse(String(value ?? '[]'));
    return Array.isArray(keys) ? keys.filter((k) => CHECKLIST_KEYS.includes(k)) : [];
  } catch {
    return [];
  }
}

const MAX_REASON = 500;
const MAX_URL = 300;

type Row = Record<string, string | number | null>;

const json = (body: unknown, status = 200, cache = 'no-store') =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': cache },
  });

const str = (value: unknown) => (typeof value === 'string' ? value : null);
const printCount = (row: Row) => {
  try {
    const keys = JSON.parse(String(row.prints ?? '[]'));
    return Array.isArray(keys) ? keys.length : 0;
  } catch {
    return 0;
  }
};

/** Only links inside the site ("/livros/x") or to it, so a card can't point elsewhere. */
function cleanBookUrl(value: string): string | null {
  const text = value.trim();
  if (text === '') return '';
  if (text.length > MAX_URL) return null;
  try {
    const url = new URL(text, 'https://bibliotecaarkanis.com.br');
    if (url.hostname !== 'bibliotecaarkanis.com.br' || !text.match(/^(\/[^/]|https:\/\/)/))
      return null;
    return url.pathname + url.search + url.hash;
  } catch {
    return null;
  }
}

async function loadRows(env: Env, table: Table, onlyVisible: boolean): Promise<Row[]> {
  const where = onlyVisible ? 'WHERE hidden = 0' : '';
  const { results } = await env.DB.prepare(
    `SELECT * FROM ${table} ${where} ORDER BY position IS NULL, position, created_at DESC`,
  ).all<Row>();
  return results;
}

/** What anyone may see of a card. */
function publicCard(table: Table, row: Row) {
  const stage = stageOf(row.status);
  const base = {
    id: row.id,
    kind: KIND_OF[table],
    column: columnOf(stage),
    stage,
    createdAt: row.created_at,
    prints: printCount(row),
    rejectReason: stage === 'recusado' ? (row.reject_reason ?? '') : '',
    link: stage === 'publicado' ? (row.book_url ?? '') : '',
  };
  return table === 'submissions'
    ? {
        ...base,
        title: row.titulo,
        collection: row.colecao,
        // A rejected card doesn't name who sent it (the name stays in the admin's details).
        by: stage === 'recusado' ? '' : (row.nome ?? ''),
      }
    : { ...base, title: row.livro, type: row.tipo, bookSlug: row.livro_slug ?? '' };
}

async function publicBoard(env: Env): Promise<Response> {
  const [submissions, reports] = await Promise.all([
    loadRows(env, 'submissions', true),
    loadRows(env, 'reports', true),
  ]);
  return json(
    {
      cards: [
        ...submissions.map((row) => publicCard('submissions', row)),
        ...reports.map((row) => publicCard('reports', row)),
      ],
    },
    200,
    'public, max-age=30',
  );
}

/** "email=Name" pairs from ADMIN_NAMES; an admin not listed shows as their email. */
function displayName(env: Env, email: string): string {
  for (const pair of (env.ADMIN_NAMES ?? '').split(',')) {
    const [key, name] = pair.split('=').map((part) => part.trim());
    if (key && name && key.toLowerCase() === email.toLowerCase()) return name;
  }
  return email;
}

async function adminItems(env: Env): Promise<Response> {
  const [submissions, reports, history] = await Promise.all([
    loadRows(env, 'submissions', false),
    loadRows(env, 'reports', false),
    env.DB.prepare('SELECT * FROM status_history ORDER BY at').all<Row>(),
  ]);
  const historyOf = new Map<string, Row[]>();
  for (const entry of history.results) {
    const key = `${entry.item_table}:${entry.item_id}`;
    historyOf.set(key, [...(historyOf.get(key) ?? []), entry]);
  }
  const full = (table: Table, row: Row) => ({
    ...publicCard(table, row),
    fields: row,
    hidden: row.hidden === 1,
    rejectReason: row.reject_reason ?? '',
    link: row.book_url ?? '',
    updatedAt: row.updated_at,
    checklist: table === 'submissions' ? parseChecklist(row.checklist) : [],
    history: (historyOf.get(`${table}:${row.id}`) ?? []).map((h) => ({
      from: h.from_status ? stageOf(h.from_status) : null,
      to: stageOf(h.to_status),
      by: h.actor ? displayName(env, String(h.actor)) : null,
      at: h.at,
    })),
  });
  return json({
    cards: [
      ...submissions.map((row) => full('submissions', row)),
      ...reports.map((row) => full('reports', row)),
    ],
  });
}

async function findRow(env: Env, table: Table, id: string): Promise<Row | null> {
  return env.DB.prepare(`SELECT * FROM ${table} WHERE id = ?`).bind(id).first<Row>();
}

const now = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');

async function updateItem(env: Env, kind: Kind, id: string, request: Request, actor: string) {
  const table = TABLE_OF[kind];
  const row = await findRow(env, table, id);
  if (!row) return json({ error: 'not-found' }, 404);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return json({ error: 'invalid-body' }, 400);
  }

  const sets: string[] = [];
  const values: unknown[] = [];
  const set = (column: string, value: unknown) => {
    sets.push(`${column} = ?`);
    values.push(value);
  };

  let reason = str(row.reject_reason) ?? '';
  if (typeof body.rejectReason === 'string') {
    reason = body.rejectReason.trim().slice(0, MAX_REASON);
    set('reject_reason', reason || null);
  }

  let statusChange: { from: string; to: string } | null = null;
  if (body.stage !== undefined) {
    if (!STAGES.includes(body.stage as Stage)) return json({ error: 'invalid-stage' }, 400);
    const to = STATUS_OF[body.stage as Stage];
    if (to === 'rejected' && !reason) return json({ error: 'reason-required' }, 400);
    if (to !== row.status) {
      set('status', to);
      statusChange = { from: String(row.status), to };
    }
  }

  if (typeof body.link === 'string') {
    const link = cleanBookUrl(body.link);
    if (link === null) return json({ error: 'invalid-link' }, 400);
    set('book_url', link || null);
  }
  if (typeof body.hidden === 'boolean') set('hidden', body.hidden ? 1 : 0);
  if (body.clearContact === true) set('contato', null);
  if (body.checklist !== undefined) {
    if (table !== 'submissions' || !Array.isArray(body.checklist))
      return json({ error: 'invalid-checklist' }, 400);
    const keys = CHECKLIST_KEYS.filter((key) => (body.checklist as unknown[]).includes(key));
    set('checklist', JSON.stringify(keys));
  }

  if (sets.length === 0) return json({ ok: true });
  set('updated_at', now());

  const statements = [
    env.DB.prepare(`UPDATE ${table} SET ${sets.join(', ')} WHERE id = ?`).bind(...values, id),
  ];
  if (statusChange) {
    statements.push(
      env.DB.prepare(
        'INSERT INTO status_history (item_table, item_id, from_status, to_status, actor) VALUES (?, ?, ?, ?, ?)',
      ).bind(table, id, statusChange.from, statusChange.to, actor),
    );
  }
  await env.DB.batch(statements);
  return json({ ok: true });
}

/**
  A column's order after a drag: every card listed gets that column and its position.
  Dropped into Concluídos, a card that wasn't there yet is published (rejecting needs a
  reason, so it is done in the drawer); one already there keeps Publicado or Recusado.
*/
async function reorder(env: Env, request: Request, actor: string) {
  let body: { column?: unknown; items?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return json({ error: 'invalid-body' }, 400);
  }
  const column = body.column as Column;
  if (!COLUMNS.includes(column)) return json({ error: 'invalid-column' }, 400);
  if (!Array.isArray(body.items) || body.items.length > 500)
    return json({ error: 'invalid-items' }, 400);

  const statements: D1PreparedStatement[] = [];
  for (const [position, item] of body.items.entries()) {
    const { kind, id } = (item ?? {}) as { kind?: Kind; id?: string };
    const table = kind ? TABLE_OF[kind] : undefined;
    if (!table || typeof id !== 'string') return json({ error: 'invalid-items' }, 400);
    const row = await findRow(env, table, id);
    if (!row) return json({ error: 'not-found', id }, 404);

    const stage = stageOf(row.status);
    const target: Stage =
      column === 'concluido' ? (columnOf(stage) === 'concluido' ? stage : 'publicado') : column;
    const to = STATUS_OF[target];
    if (row.status !== to) {
      statements.push(
        env.DB.prepare(
          `UPDATE ${table} SET status = ?, position = ?, updated_at = ? WHERE id = ?`,
        ).bind(to, position, now(), id),
        env.DB.prepare(
          'INSERT INTO status_history (item_table, item_id, from_status, to_status, actor) VALUES (?, ?, ?, ?, ?)',
        ).bind(table, id, row.status, to, actor),
      );
    } else {
      statements.push(
        env.DB.prepare(`UPDATE ${table} SET position = ? WHERE id = ?`).bind(position, id),
      );
    }
  }
  if (statements.length > 0) await env.DB.batch(statements);
  return json({ ok: true });
}

/** Deletes a card for good: the row, its status history and its screenshots in R2. */
async function deleteItem(env: Env, kind: Kind, id: string) {
  const table = TABLE_OF[kind];
  const row = await findRow(env, table, id);
  if (!row) return json({ error: 'not-found' }, 404);
  let keys: unknown;
  try {
    keys = JSON.parse(String(row.prints ?? '[]'));
  } catch {
    keys = [];
  }
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id),
    env.DB.prepare('DELETE FROM status_history WHERE item_table = ? AND item_id = ?').bind(
      table,
      id,
    ),
  ]);
  const printKeys = Array.isArray(keys)
    ? keys.filter((k): k is string => typeof k === 'string')
    : [];
  if (printKeys.length > 0) {
    // The row is already gone; a failure here only leaves orphan files behind.
    await env.PRINTS.delete(printKeys).catch((error) =>
      console.warn(`board: could not delete prints of ${table}/${id}`, error),
    );
  }
  return json({ ok: true });
}

async function screenshot(env: Env, kind: Kind, id: string, n: number) {
  const row = await findRow(env, TABLE_OF[kind], id);
  if (!row) return new Response('Not Found', { status: 404 });
  let keys: unknown;
  try {
    keys = JSON.parse(String(row.prints ?? '[]'));
  } catch {
    keys = [];
  }
  const key = Array.isArray(keys) ? keys[n - 1] : undefined;
  if (typeof key !== 'string') return new Response('Not Found', { status: 404 });
  const object = await env.PRINTS.get(key);
  if (!object) return new Response('Not Found', { status: 404 });
  return new Response(object.body, {
    headers: {
      'Content-Type': object.httpMetadata?.contentType ?? 'application/octet-stream',
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

const ADMIN_ITEM = /^\/api\/admin\/items\/(livro|problema)\/([0-9a-f-]{36})$/;
const ADMIN_PRINT = /^\/api\/admin\/prints\/(livro|problema)\/([0-9a-f-]{36})\/(\d{1,2})$/;

/** Routes /api/painel and /api/admin/*; null when the path is neither. */
export async function handleBoard(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  const { pathname } = url;

  if (pathname === '/api/painel') {
    if (request.method !== 'GET') return json({ error: 'method' }, 405);
    return publicBoard(env);
  }
  if (!pathname.startsWith('/api/admin/')) return null;

  const email = await adminEmail(request, env);
  if (!email) return json({ error: 'unauthorized' }, 403);

  // Changes only from the site's own pages.
  if (request.method !== 'GET') {
    const origin = request.headers.get('Origin');
    if (origin !== url.origin) return json({ error: 'origin' }, 403);
  }

  if (pathname === '/api/admin/items' && request.method === 'GET') return adminItems(env);
  if (pathname === '/api/admin/order' && request.method === 'POST')
    return reorder(env, request, email);
  if (pathname === '/api/admin/me' && request.method === 'GET') return json({ email });

  const item = pathname.match(ADMIN_ITEM);
  if (item && request.method === 'PATCH')
    return updateItem(env, item[1] as Kind, item[2], request, email);
  if (item && request.method === 'DELETE') return deleteItem(env, item[1] as Kind, item[2]);

  const print = pathname.match(ADMIN_PRINT);
  if (print && request.method === 'GET') {
    return screenshot(env, print[1] as Kind, print[2], Number(print[3]));
  }
  return json({ error: 'not-found' }, 404);
}
