/* Bindings and secrets of the Cloudflare Pages project (see docs/forms-setup.md). */
export interface Env {
  /** D1 database with the submissions and reports tables (migrations/). */
  DB: D1Database;
  /** Private R2 bucket for uploaded screenshots. */
  PRINTS: R2Bucket;
  /** Turnstile secret key (secret). */
  TURNSTILE_SECRET_KEY: string;
  /** Discord webhook of a private channel, to be told about new submissions (secret, optional). */
  DISCORD_WEBHOOK_URL?: string;
}
