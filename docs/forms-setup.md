# Forms: Cloudflare setup

`/contribuir` and `/reportar` post to two Pages Functions (`functions/api/contribuir.ts`, `functions/api/reportar.ts`, shared code in `server/`). Each request goes through:

1. **Origin check:** only the site's own pages can post.
2. **Turnstile:** the token from the widget is verified with Cloudflare.
3. **Validation:** the same rules as the browser (required fields, sizes, allowed values; up to 5 PNG/JPG screenshots of 10 MB, checked by their first bytes).
4. **R2:** screenshots go to the private bucket as `contribuir/<id>/1.png`, `reportar/<id>/2.jpg`…
5. **D1:** one row in `submissions` or `reports` with status `new`.
6. **Discord:** a message in a private channel (title, book, text preview, number of screenshots). The contact is never sent to Discord.

The browser shows the success panel for a 201, the Turnstile message for a 403 and the generic failure for anything else.

## One-time setup (Cloudflare dashboard)

1. **D1 database.** Storage & Databases → D1 → Create, name `biblioteca-arkanis`. Create the tables with the SQL in `migrations/0001_forms.sql`, either in the database's Console tab or with:

   ```sh
   npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0001_forms.sql
   ```

2. **R2 bucket.** R2 → Create bucket, name `biblioteca-arkanis-prints`. Keep it private (no public access, no custom domain).
3. **Turnstile.** Turnstile → Add widget: name "Biblioteca Arkanis", hostnames `bibliotecaarkanis.com.br` and the `*.pages.dev` address of the project, mode **Managed**. Copy the site key and the secret key.
4. **Discord (optional).** In a private channel: Edit channel → Integrations → Webhooks → New webhook → Copy webhook URL.
5. **Pages project → Settings → Bindings:**
   - D1 database: variable name `DB`, database `biblioteca-arkanis`;
   - R2 bucket: variable name `PRINTS`, bucket `biblioteca-arkanis-prints`.

   Add them for **Production** and **Preview**.

6. **Pages project → Settings → Variables and secrets** (Production and Preview):
   - `PUBLIC_TURNSTILE_SITE_KEY` (type Text): the Turnstile site key. Used at build time, so redeploy after setting it.
   - `TURNSTILE_SECRET_KEY` (type Secret): the Turnstile secret key.
   - `DISCORD_WEBHOOK_URL` (type Secret, optional): the webhook URL.

7. **Redeploy** (Deployments → the latest one → Retry deployment, or push a commit).

## Checking it works

Send a test book on `/contribuir`. You should see "Envio recebido!", the row in D1 (`SELECT * FROM submissions ORDER BY created_at DESC LIMIT 5;`), the screenshots in R2 and the message on Discord. Then delete the test row (and its screenshots).

## Running it locally

`npm run dev` shows the forms with Turnstile's test key, but `/api/*` only exists in Cloudflare's runtime. To try the whole flow:

```sh
cp .dev.vars.example .dev.vars          # test Turnstile secret (always passes)
npm run build
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0001_forms.sql
npx wrangler pages dev dist --d1 DB=biblioteca-arkanis --r2 PRINTS
```

## Reviewing submissions

Until there is an admin page, use the D1 console and the R2 bucket in the dashboard. Statuses: `new` → `reviewing` → `accepted` / `published` / `rejected`. When an item is closed, clear its contact (`UPDATE submissions SET contato = NULL WHERE id = '…';`), as promised on the forms.
