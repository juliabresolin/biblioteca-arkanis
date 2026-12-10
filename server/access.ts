/*
  Who is calling /api/admin/*: checks the Cloudflare Access token (a JWT signed by the
  Access team) on every request, so the admin API stays closed even where Access doesn't
  sit in front, such as the Worker's *.workers.dev address. Settings (wrangler.jsonc vars):
  - ACCESS_TEAM_DOMAIN: https://<team>.cloudflareaccess.com
  - ACCESS_AUD: the Access application's "Application Audience (AUD) Tag"
  Without them every admin request is refused. For `wrangler dev`, ACCESS_DEV_EMAIL in
  .dev.vars lets localhost in as that email (never on any other hostname).
*/
import type { Env } from './env';

interface Jwk extends JsonWebKey {
  kid: string;
}

const CERTS_TTL_MS = 60 * 60 * 1000;
let certs: { team: string; keys: Jwk[]; fetchedAt: number } | undefined;

async function accessKeys(team: string, refresh = false): Promise<Jwk[]> {
  if (!refresh && certs && certs.team === team && Date.now() - certs.fetchedAt < CERTS_TTL_MS) {
    return certs.keys;
  }
  const response = await fetch(`${team}/cdn-cgi/access/certs`);
  if (!response.ok) throw new Error(`access certs: ${response.status}`);
  const { keys } = (await response.json()) as { keys: Jwk[] };
  certs = { team, keys, fetchedAt: Date.now() };
  return keys;
}

const base64UrlDecode = (part: string) =>
  Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

const decodeJson = <T>(part: string): T =>
  JSON.parse(new TextDecoder().decode(base64UrlDecode(part)));

const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/** The signed-in admin's email, or null when the request isn't from Access. */
export async function adminEmail(request: Request, env: Env): Promise<string | null> {
  const url = new URL(request.url);
  if (env.ACCESS_DEV_EMAIL && LOCAL_HOSTS.has(url.hostname)) return env.ACCESS_DEV_EMAIL;

  const team = env.ACCESS_TEAM_DOMAIN?.replace(/\/+$/, '');
  if (!team || !env.ACCESS_AUD) return null;

  const token = request.headers.get('Cf-Access-Jwt-Assertion');
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  try {
    const header = decodeJson<{ alg?: string; kid?: string }>(parts[0]);
    const payload = decodeJson<{
      aud?: string | string[];
      iss?: string;
      exp?: number;
      nbf?: number;
      email?: string;
    }>(parts[1]);
    if (header.alg !== 'RS256' || !header.kid) return null;

    let key = (await accessKeys(team)).find((k) => k.kid === header.kid);
    // Access rotates its keys: an unknown kid may just mean our copy is old.
    if (!key) key = (await accessKeys(team, true)).find((k) => k.kid === header.kid);
    if (!key) return null;

    const cryptoKey = await crypto.subtle.importKey(
      'jwk',
      key,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify'],
    );
    const valid = await crypto.subtle.verify(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      base64UrlDecode(parts[2]),
      new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
    );
    if (!valid) return null;

    const now = Math.floor(Date.now() / 1000);
    const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!audiences.includes(env.ACCESS_AUD)) return null;
    if (payload.iss !== team) return null;
    if (!payload.exp || payload.exp < now) return null;
    if (payload.nbf && payload.nbf > now + 60) return null;
    return payload.email ?? null;
  } catch (error) {
    console.warn('access: token check failed', error);
    return null;
  }
}
