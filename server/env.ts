/* Bindings and secrets of the Worker (wrangler.jsonc and docs/forms-setup.md). */
export interface Env {
  /** The static site (dist/), served by Workers static assets. */
  ASSETS: Fetcher;
  /** D1 database with the submissions and reports tables (migrations/). */
  DB: D1Database;
  /** Private R2 bucket for uploaded screenshots. */
  PRINTS: R2Bucket;
  /** Turnstile secret key (secret). */
  TURNSTILE_SECRET_KEY: string;
  /** Discord webhook of a private channel, to be told about new submissions (secret, optional). */
  DISCORD_WEBHOOK_URL?: string;
}
