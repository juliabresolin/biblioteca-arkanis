-- The /painel board (public) and /painel/admin (behind Cloudflare Access).
-- Apply once with: npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0002_board.sql
-- (or paste it in the D1 console of the Cloudflare dashboard). Only adds columns and a table.
--
-- Board columns ↔ status: Na fila = new · Em andamento = reviewing (or accepted) ·
-- Concluído = published · Recusado = rejected.
-- position: order inside its column (lower first; NULL = newest first, after the ordered ones).
-- reject_reason: required to reject; shown on the public card.
-- book_url: link of the published book or fix (/livros/<slug>), shown on the public card.
-- hidden: 1 keeps the card off the public board.

ALTER TABLE submissions ADD COLUMN updated_at TEXT;
ALTER TABLE submissions ADD COLUMN position REAL;
ALTER TABLE submissions ADD COLUMN reject_reason TEXT;
ALTER TABLE submissions ADD COLUMN book_url TEXT;
ALTER TABLE submissions ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;

ALTER TABLE reports ADD COLUMN updated_at TEXT;
ALTER TABLE reports ADD COLUMN position REAL;
ALTER TABLE reports ADD COLUMN reject_reason TEXT;
ALTER TABLE reports ADD COLUMN book_url TEXT;
ALTER TABLE reports ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;

-- Every status change made in the admin, newest last.
CREATE TABLE status_history (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_table TEXT NOT NULL CHECK (item_table IN ('submissions', 'reports')),
  item_id TEXT NOT NULL,
  from_status TEXT,
  to_status TEXT NOT NULL,
  at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX status_history_item ON status_history (item_table, item_id, at);
