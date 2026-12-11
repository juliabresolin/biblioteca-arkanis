-- Who moved a card: the admin's email (from Cloudflare Access) on each status change.
-- Apply once with: npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0003_history_actor.sql
-- Older entries keep actor NULL.
ALTER TABLE status_history ADD COLUMN actor TEXT;
