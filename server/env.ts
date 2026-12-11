/* Bindings and secrets of the Worker (wrangler.jsonc and docs/forms-setup.md). */
import type { Presence } from './presence';

export interface Env {
  /** The static site (dist/), served by Workers static assets. */
  ASSETS: Fetcher;
  /** D1 database with the submissions and reports tables (migrations/). */
  DB: D1Database;
  /** Private R2 bucket for uploaded screenshots. */
  PRINTS: R2Bucket;
  /** Live presence counter (server/presence.ts). */
  PRESENCE: DurableObjectNamespace<Presence>;
  /** Turnstile secret key (secret). */
  TURNSTILE_SECRET_KEY: string;
  /**
   * Hostnames Turnstile tokens may come from, comma-separated (optional). When unset, a
   * token must come from the hostname the request was served on.
   */
  TURNSTILE_HOSTNAMES?: string;
  /** Cloudflare Access team, https://<team>.cloudflareaccess.com (server/access.ts). */
  ACCESS_TEAM_DOMAIN?: string;
  /** Audience (AUD) tag of the Access application that protects the admin. */
  ACCESS_AUD?: string;
  /** Names shown in the admin's history: "email=Name" pairs, comma-separated (optional). */
  ADMIN_NAMES?: string;
  /** Local development only (.dev.vars): lets localhost into the admin as this email. */
  ACCESS_DEV_EMAIL?: string;
  /** Discord webhook of a private channel, to be told about new submissions (secret, optional). */
  DISCORD_WEBHOOK_URL?: string;
}
