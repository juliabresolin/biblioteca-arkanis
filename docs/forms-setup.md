# Forms: Cloudflare setup

The site runs as a **Cloudflare Worker with static assets**: `dist/` is served as assets, and only `/api/*` runs the Worker (`worker/index.ts`), which handles `/api/contribuir` and `/api/reportar`. The form rules are in `server/specs.ts`, the shared handling in `server/forms.ts`, and the bindings in `wrangler.jsonc` (an assets-only Worker can't get bindings from the dashboard, so they live in the repo).

Each request goes through:

1. **Origin check:** only the site's own pages can post.
2. **Turnstile:** the token from the widget is redeemed with Cloudflare's Siteverify (10 s timeout). It must succeed, carry this form's action (`contribuir` or `reportar`, the widget's `data-action`) and come from an allowed hostname: the one the request was served on, or the list in the optional `TURNSTILE_HOSTNAMES` variable (comma-separated). Tokens are single-use: the page resets the widget after each attempt.
3. **Validation:** the same rules as the browser (required fields, sizes, allowed values; up to 5 PNG/JPG screenshots of 10 MB, checked by their first bytes).
4. **R2:** screenshots go to the private bucket as `contribuir/<id>/1.png`, `reportar/<id>/2.jpg`…
5. **D1:** one row in `submissions` or `reports` with status `new`.
6. **Discord:** a message in a private channel (title, book, text preview, number of screenshots). The contact is never sent to Discord.

The browser shows the success panel for a 201, the Turnstile message for a 403 and the generic failure for anything else.

## One-time setup

1. **D1 database.** Storage & Databases → D1 → Create, name `biblioteca-arkanis`. Copy its **database ID** into `wrangler.jsonc` (`d1_databases[0].database_id`) and commit. Create the tables:

   ```sh
   npx wrangler login
   npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0001_forms.sql
   ```

2. **R2 bucket.** R2 → Create bucket, name `biblioteca-arkanis-prints`. Keep it private (no public access, no custom domain).
3. **Turnstile.** Turnstile → Add widget: hostnames `bibliotecaarkanis.com.br` and the Worker's `*.workers.dev` address, mode **Managed**. Keep the secret key out of chats and commits.
4. **Discord (optional).** In a private channel: Edit channel → Integrations → Webhooks → New webhook → Copy webhook URL.
5. **Worker name.** `name` in `wrangler.jsonc` must be the Worker's name in the dashboard.
6. **Worker → Settings:**
   - **Build → Variables and secrets** (used while building): `PUBLIC_TURNSTILE_SITE_KEY` = the Turnstile site key.
   - **Variables and secrets** (runtime), both of type **Secret**: `TURNSTILE_SECRET_KEY` and, optionally, `DISCORD_WEBHOOK_URL`. Or from the terminal: `npx wrangler secret put TURNSTILE_SECRET_KEY`.
   - **Build → Build configuration:** build command `npm run build`, deploy command `npx wrangler deploy`.
7. **Deploy:** push a commit (or retry the latest build). The bindings come from `wrangler.jsonc`; secrets set in the dashboard are kept between deploys.

## Checking it works

Send a test book on `/contribuir`. You should see "Envio recebido!", the row in D1 (`SELECT * FROM submissions ORDER BY created_at DESC LIMIT 5;`), the screenshots in R2 and the message on Discord. Then delete the test row (and its screenshots). Errors show in the Worker's Logs (observability is on).

## Running it locally

`npm run dev` shows the forms with Turnstile's test key, but `/api/*` only exists in the Worker. To try the whole flow:

```sh
cp .dev.vars.example .dev.vars          # test Turnstile secret (always passes)
npm run build
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0001_forms.sql
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0002_board.sql
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0003_history_actor.sql
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0004_review_checklist.sql
npx wrangler dev                        # http://localhost:8787, local D1 and R2
```

## Admin board (`/painel/admin`)

1. **Database.** Apply the board migration once (only adds columns and a table):

   ```sh
   npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0002_board.sql
   npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0003_history_actor.sql
   npx wrangler d1 execute biblioteca-arkanis --remote --file=migrations/0004_review_checklist.sql
   ```

2. **Cloudflare Access.** Zero Trust → (first time: choose the Free plan) → Access controls → Applications → Add → Self-hosted:
   - name `Biblioteca Arkanis admin`; session duration as you like (24 h is fine);
   - public hostnames: `bibliotecaarkanis.com.br` with path `painel/admin`, and `bibliotecaarkanis.com.br` with path `api/admin`;
   - policy `Admin`, action Allow, include **Emails**: the admin's email;
   - login method: One-time PIN (a code sent to that email).
3. **Tell the Worker.** From the application's overview copy the **Application Audience (AUD) Tag**, and from Settings the **team domain** (`https://<team>.cloudflareaccess.com`). Put them in `wrangler.jsonc` → `vars` (`ACCESS_AUD`, `ACCESS_TEAM_DOMAIN`), commit and push. Until then the admin API answers 403 to everyone.

Locally, `ACCESS_DEV_EMAIL` in `.dev.vars` lets `localhost` in (only localhost):

```sh
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0002_board.sql
npx wrangler d1 execute biblioteca-arkanis --local --file=migrations/0003_history_actor.sql
npx wrangler dev                        # http://localhost:8787/painel/admin
```

## Reviewing submissions

On `/painel/admin`: drag cards between the columns (Na fila → Em revisão → Em transcrição → Concluídos; dropping into Concluídos publishes) or open one to see its screenshots and change it. Rejecting is done in the drawer and needs a reason (shown on the public board). When an item is closed, answer the person if they left a contact, then use "Apagar contato", as promised on the forms; the admin flags closed cards that still hold one.
