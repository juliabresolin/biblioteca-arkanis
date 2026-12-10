/*
  Live presence (server/presence.ts): keeps one WebSocket to /api/presence while the page
  is visible and fills
  - [data-presence="online"] in the footer: "12 pessoas na biblioteca agora";
  - [data-presence="book"] on a book: "Você e mais 2 pessoas lendo agora" (2 or more only).
  Both stay hidden until the first count arrives, so the page looks the same when the API
  isn't there (astro dev) or the connection fails. A tab hidden for a while disconnects,
  so the numbers mean people actually here, and reconnects when it's shown again.
*/

const online = document.querySelector<HTMLElement>('[data-presence="online"]');
const reading = document.querySelector<HTMLElement>('[data-presence="book"]');
const slug = document.querySelector<HTMLElement>('[data-reader]')?.dataset.slug;

const PING_MS = 45_000;
const HIDDEN_GRACE_MS = 60_000;
const MAX_FAILURES = 5;

let socket: WebSocket | undefined;
let pingTimer: number | undefined;
let retryTimer: number | undefined;
let hiddenTimer: number | undefined;
let failures = 0;

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Fills a line from text and numbers (numbers go in the readable font) or hides it (null). */
function setLine(element: HTMLElement | null, parts: (string | number)[] | null): void {
  if (!element) return;
  if (parts === null) {
    element.hidden = true;
    return;
  }
  const target = element.querySelector<HTMLElement>('[data-presence-text]') ?? element;
  target.replaceChildren(
    ...parts.map((part) => {
      if (typeof part === 'string') return part;
      const num = document.createElement('span');
      num.className = 'presence-num';
      num.textContent = String(part);
      return num;
    }),
  );
  element.hidden = false;
}

function show(data: { online?: number; reading?: number }): void {
  if (typeof data.online === 'number' && data.online > 0) {
    const n = data.online;
    setLine(online, [n, ` ${plural(n, 'pessoa', 'pessoas')} na biblioteca agora`]);
  }
  if (typeof data.reading === 'number') {
    const others = data.reading - 1;
    setLine(
      reading,
      others > 0
        ? ['Você e mais ', others, ` ${plural(others, 'pessoa', 'pessoas')} lendo agora`]
        : null,
    );
  }
}

function hideAll(): void {
  setLine(online, null);
  setLine(reading, null);
}

function connect(): void {
  if (socket || document.hidden || failures >= MAX_FAILURES) return;
  window.clearTimeout(retryTimer);

  const url = new URL('/api/presence', location.href);
  url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  if (slug) url.searchParams.set('livro', slug);

  let opened = false;
  const ws = new WebSocket(url);
  socket = ws;

  ws.addEventListener('open', () => {
    opened = true;
    failures = 0;
    pingTimer = window.setInterval(() => ws.send('ping'), PING_MS);
  });

  ws.addEventListener('message', (event) => {
    if (event.data === 'pong') return;
    try {
      show(JSON.parse(event.data));
    } catch {
      // Not ours; ignore.
    }
  });

  ws.addEventListener('close', () => {
    window.clearInterval(pingTimer);
    if (socket === ws) socket = undefined;
    hideAll();
    if (!opened) failures += 1;
    // Unexpected drop while the page is in use: try again, waiting longer each time.
    if (!document.hidden && failures < MAX_FAILURES) {
      retryTimer = window.setTimeout(connect, Math.min(60_000, 2_000 * 2 ** failures));
    }
  });
}

function disconnect(): void {
  window.clearTimeout(retryTimer);
  const ws = socket;
  socket = undefined;
  ws?.close(1000, 'bye');
  hideAll();
}

if (online || reading) {
  document.addEventListener('visibilitychange', () => {
    window.clearTimeout(hiddenTimer);
    if (document.hidden) hiddenTimer = window.setTimeout(disconnect, HIDDEN_GRACE_MS);
    else connect();
  });
  // Leaving the page (or going into the back/forward cache) closes the socket right away.
  window.addEventListener('pagehide', disconnect);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) connect();
  });

  connect();
}
