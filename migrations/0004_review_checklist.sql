-- Review checklist of a new book in /painel/admin: JSON array of the keys checked
-- (see REVIEW_CHECKLIST in src/data/board.ts). Only submissions have it.
-- Apply once with: npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0004_review_checklist.sql
ALTER TABLE submissions ADD COLUMN checklist TEXT;
