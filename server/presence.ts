/*
  Live presence: how many people have the site open, and how many are on each book.
  One Durable Object ("global") holds every visitor's WebSocket, using the Hibernation API
  so it sleeps between changes and the open connections cost nothing while idle. Each
  socket is tagged with the page: "livro:<slug>" on a book, "site" elsewhere. Whenever
  someone arrives or leaves, everyone gets { online, reading } (reading only on books).
  Keep-alive pings are answered by the runtime without waking the object.
*/
import { DurableObject } from 'cloudflare:workers';
import type { Env } from './env';

const SLUG = /^[a-z0-9-]{1,100}$/;

export class Presence extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
  }

  async fetch(request: Request): Promise<Response> {
    const book = new URL(request.url).searchParams.get('livro');
    const tag = book && SLUG.test(book) ? `livro:${book}` : 'site';

    const { 0: client, 1: server } = new WebSocketPair();
    this.ctx.acceptWebSocket(server, [tag]);
    this.broadcast();
    return new Response(null, { status: 101, webSocket: client });
  }

  // Visitors only send keep-alive pings (answered automatically); anything else is ignored.
  async webSocketMessage(): Promise<void> {}

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try {
      ws.close(code === 1005 ? 1000 : code, 'bye');
    } catch {
      // Already closed.
    }
    this.broadcast(ws);
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    this.broadcast(ws);
  }

  /** Sends the current counts to every open socket, leaving out one that is closing. */
  private broadcast(leaving?: WebSocket): void {
    const sockets = this.ctx.getWebSockets().filter((ws) => ws !== leaving);
    const perTag = new Map<string, number>();
    for (const ws of sockets) {
      const tag = this.ctx.getTags(ws)[0] ?? 'site';
      perTag.set(tag, (perTag.get(tag) ?? 0) + 1);
    }

    for (const ws of sockets) {
      const tag = this.ctx.getTags(ws)[0] ?? 'site';
      const message = tag.startsWith('livro:')
        ? { online: sockets.length, reading: perTag.get(tag) ?? 1 }
        : { online: sockets.length };
      try {
        ws.send(JSON.stringify(message));
      } catch {
        // The socket went away in the meantime; its close event will broadcast again.
      }
    }
  }
}

/** /api/presence: same-origin WebSocket upgrades only, handed to the single Presence object. */
export function handlePresence(request: Request, env: Env): Promise<Response> | Response {
  if (request.headers.get('Upgrade')?.toLowerCase() !== 'websocket') {
    return new Response('Expected a WebSocket', { status: 426 });
  }
  const origin = request.headers.get('Origin');
  if (origin !== new URL(request.url).origin) {
    return new Response('Forbidden', { status: 403 });
  }
  const stub = env.PRESENCE.get(env.PRESENCE.idFromName('global'));
  return stub.fetch(request);
}
