/*
  Cloudflare Worker of the site. The static build (dist/) is served by Workers static
  assets; this script only runs for /api/* (see "run_worker_first" in wrangler.jsonc)
  and handles the two forms. Everything else goes to the assets.
*/
import { handleForm, methodNotAllowed, type FormSpec } from '../server/forms';
import { contribuir, reportar } from '../server/specs';
import type { Env } from '../server/env';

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
    if (pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
