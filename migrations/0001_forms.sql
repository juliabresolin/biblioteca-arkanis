-- Forms of /contribuir (submissions) and /reportar (reports).
-- Apply once with: npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0001_forms.sql
-- (or paste it in the D1 console of the Cloudflare dashboard).
-- Status: new → reviewing → accepted / published / rejected.
-- prints: JSON array of R2 keys (bucket bound as PRINTS).
-- contato is private: never shown on the site; clear it when the item is closed.

CREATE TABLE submissions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewing', 'accepted', 'published', 'rejected')),
  titulo TEXT NOT NULL,
  autor TEXT,
  colecao TEXT,
  onde TEXT NOT NULL,
  texto TEXT,
  nome TEXT,
  contato TEXT,
  prints TEXT NOT NULL DEFAULT '[]'
);

CREATE INDEX submissions_status ON submissions (status, created_at);

CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewing', 'accepted', 'published', 'rejected')),
  tipo TEXT NOT NULL,
  livro TEXT NOT NULL,
  livro_slug TEXT,
  descricao TEXT NOT NULL,
  contato TEXT,
  prints TEXT NOT NULL DEFAULT '[]'
);

CREATE INDEX reports_status ON reports (status, created_at);
