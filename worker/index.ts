/*
  Cloudflare Worker of the site. The static build (dist/) is served by Workers static
  assets; this script only runs for /api/* (see "run_worker_first" in wrangler.jsonc):
  the two forms, the /painel board (public and admin) and the live presence counter.
  Everything else goes to the assets.
*/
import { handleForm, methodNotAllowed, type FormSpec } from '../server/forms';
import { contribuir, reportar } from '../server/specs';
import { handlePresence } from '../server/presence';
import { handleBoard } from '../server/board';
import type { Env } from '../server/env';

// Durable Object classes must be exported by the Worker's main module.
export { Presence } from '../server/presence';

const ROUTES: Record<string, FormSpec> = {
  '/api/contribuir': contribuir,
  '/api/reportar': reportar,
};

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    const spec = ROUTES[pathname];
    if (spec) {
      if (request.method !== 'POST') return methodNotAllowed();
      return handleForm(spec, { request, env, waitUntil: (promise) => ctx.waitUntil(promise) });
    }
    if (pathname === '/api/presence') return handlePresence(request, env);
    const board = await handleBoard(request, env);
    if (board) return board;
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
