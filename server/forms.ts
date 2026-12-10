/*
  Handling of the /contribuir and /reportar forms, shared by both routes of the Worker
  (worker/index.ts; the forms themselves are in server/specs.ts). Each request is:
  same-origin check → Turnstile → validation → screenshots to R2 → row in D1 →
  Discord message (in the background).
  The rules mirror the browser validation in src/scripts/forms.ts.
*/
import type { Env } from './env';

interface FieldRule {
  required?: boolean;
  max: number;
  /** Allowed values (choice fields). */
  oneOf?: readonly string[];
}

export interface FormSpec {
  /** "contribuir" or "reportar": table, R2 folder and Discord title. */
  kind: 'contribuir' | 'reportar';
  table: 'submissions' | 'reports';
  fields: Record<string, FieldRule>;
  /** At least one of these must be filled ("prints" counts uploaded files). */
  oneOf?: string[];
  /** Screenshot limits; keep in sync with the FileDrop props on the form page. */
  prints: { min: number; max: number; maxMb: number };
  discord: {
    title: string;
    color: number;
    /** Fields shown in the Discord message, in order, with their labels. Never the contact. */
    show: [field: string, label: string][];
  };
}

type Values = Record<string, string>;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** Checks the first bytes, since the file type sent by the browser can't be trusted. */
async function imageType(file: File): Promise<'image/png' | 'image/jpeg' | null> {
  const head = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (png.every((byte, i) => head[i] === byte)) return 'image/png';
  if (head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff) return 'image/jpeg';
  return null;
}

/** Cloudflare's test secret: every token passes (used by `wrangler dev`, see .dev.vars.example). */
const TURNSTILE_TEST_SECRET = '1x0000000000000000000000000000000AA';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const MAX_TOKEN_LENGTH = 2048;
const SITEVERIFY_TIMEOUT_MS = 10_000;

/**
 * Redeems the widget token with Cloudflare (tokens are single-use). Besides `success`,
 * the token must come from this form (`action`, set as data-action in FormArea.astro)
 * and from one of the site's hostnames. Returns null when it passes, otherwise a short
 * reason, sent back to the browser to make setup problems easy to spot (no secrets in it).
 */
async function verifyTurnstile(
  env: Env,
  token: string,
  ip: string | null,
  expected: { action: string; hostnames: string[] },
): Promise<string | null> {
  if (!env.TURNSTILE_SECRET_KEY) return 'missing-secret';
  if (!token) return 'missing-token';
  if (token.length > MAX_TOKEN_LENGTH) return 'token-too-long';
  if (expected.hostnames.length === 0) return 'no-hostnames';
  // Locally there may be no way to reach Cloudflare; the test secret always passes anyway.
  if (env.TURNSTILE_SECRET_KEY === TURNSTILE_TEST_SECRET) return null;

  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const response = await fetch(SITEVERIFY_URL, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
    });
    if (!response.ok) return `siteverify-${response.status}`;
    const result = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
      'error-codes'?: string[];
    };
    if (result.success !== true) return `failed:${(result['error-codes'] ?? []).join(',')}`;
    if (result.action !== expected.action) return `wrong-action:${result.action ?? ''}`;
    if (!expected.hostnames.includes(result.hostname ?? '')) {
      return `wrong-hostname:${result.hostname ?? ''}`;
    }
    return null;
  } catch {
    return 'siteverify-unreachable';
  }
}

/**
 * Hostnames a token may come from: TURNSTILE_HOSTNAMES (comma-separated) when set,
 * otherwise the exact hostname this request was served on.
 */
function allowedHostnames(env: Env, url: URL) {
  const configured = (env.TURNSTILE_HOSTNAMES ?? '')
    .split(',')
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean);
  return configured.length > 0 ? configured : [url.hostname];
}

const cut = (text: string, length: number) =>
  text.length > length ? `${text.slice(0, length - 1)}…` : text;

async function notifyDiscord(
  env: Env,
  spec: FormSpec,
  id: string,
  values: Values,
  prints: number,
  origin: string,
) {
  if (!env.DISCORD_WEBHOOK_URL) return;
  const fields = spec.discord.show
    .filter(([name]) => values[name])
    .map(([name, label]) => ({
      name: label,
      value: cut(
        name === 'livro_slug' ? `${origin}/livros/${values[name]}` : values[name],
        name === 'texto' || name === 'descricao' ? 900 : 300,
      ),
    }));
  if (prints > 0)
    fields.push({ name: 'Prints', value: `${prints} imagem(ns) no R2 em ${spec.kind}/${id}/` });

  await fetch(env.DISCORD_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      username: 'Biblioteca Arkanis',
      allowed_mentions: { parse: [] },
      embeds: [
        {
          title: spec.discord.title,
          color: spec.discord.color,
          fields,
          footer: { text: `${spec.table} · ${id}` },
          timestamp: new Date().toISOString(),
        },
      ],
    }),
  }).catch(() => {
    // A failed notification must not fail the submission: it is already saved.
  });
}

export async function handleForm(
  spec: FormSpec,
  {
    request,
    env,
    waitUntil,
  }: { request: Request; env: Env; waitUntil: (p: Promise<unknown>) => void },
): Promise<Response> {
  const url = new URL(request.url);

  // Only the site's own pages may post here.
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) {
    console.warn(`${spec.kind}: origin rejected (${origin})`);
    return json({ error: 'origin' }, 403);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ error: 'invalid-body' }, 400);
  }

  const ip = request.headers.get('CF-Connecting-IP');
  const token = String(form.get('cf-turnstile-response') ?? '');
  const rejected = await verifyTurnstile(env, token, ip, {
    action: spec.kind,
    hostnames: allowedHostnames(env, url),
  });
  if (rejected) {
    console.warn(`${spec.kind}: turnstile rejected (${rejected})`);
    return json({ error: 'turnstile', reason: rejected }, 403);
  }

  // Text fields
  const values: Values = {};
  const errors: string[] = [];
  for (const [name, rule] of Object.entries(spec.fields)) {
    const value = String(form.get(name) ?? '').trim();
    if (rule.required && !value) errors.push(`${name}: required`);
    if (value.length > rule.max) errors.push(`${name}: too long`);
    if (value && rule.oneOf && !rule.oneOf.includes(value)) errors.push(`${name}: invalid`);
    values[name] = value;
  }

  // Screenshots
  const files = form.getAll('prints').filter((f): f is File => f instanceof File && f.size > 0);
  const limits = spec.prints;
  if (files.length > limits.max) errors.push('prints: too many');
  if (files.length < limits.min) errors.push('prints: required');
  const prints: { file: File; type: string }[] = [];
  for (const file of files.slice(0, limits.max)) {
    const type = await imageType(file);
    if (!type) errors.push('prints: not an image');
    else if (file.size > limits.maxMb * 1024 * 1024) errors.push('prints: too big');
    else prints.push({ file, type });
  }

  if (
    spec.oneOf &&
    spec.oneOf.every((name) => (name === 'prints' ? prints.length === 0 : !values[name]))
  ) {
    errors.push(`${spec.oneOf.join('|')}: one required`);
  }
  if (errors.length > 0) return json({ error: 'validation', fields: errors }, 400);

  const id = crypto.randomUUID();
  const keys: string[] = [];
  try {
    for (const [i, { file, type }] of prints.entries()) {
      const key = `${spec.kind}/${id}/${i + 1}.${type === 'image/png' ? 'png' : 'jpg'}`;
      await env.PRINTS.put(key, file.stream(), {
        httpMetadata: { contentType: type },
        customMetadata: { originalName: cut(file.name, 200) },
      });
      keys.push(key);
    }

    const columns = ['id', ...Object.keys(spec.fields), 'prints'];
    const placeholders = columns.map(() => '?').join(', ');
    await env.DB.prepare(
      `INSERT INTO ${spec.table} (${columns.join(', ')}) VALUES (${placeholders})`,
    )
      .bind(
        id,
        ...Object.keys(spec.fields).map((name) => values[name] || null),
        JSON.stringify(keys),
      )
      .run();
  } catch (error) {
    // Don't leave orphan screenshots behind.
    if (keys.length > 0) await env.PRINTS.delete(keys).catch(() => {});
    console.error(`${spec.kind}: could not save`, error);
    return json({ error: 'storage' }, 500);
  }

  waitUntil(notifyDiscord(env, spec, id, values, keys.length, url.origin));
  return json({ ok: true, id }, 201);
}

/** Answer for methods other than POST. */
export const methodNotAllowed = () =>
  new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
