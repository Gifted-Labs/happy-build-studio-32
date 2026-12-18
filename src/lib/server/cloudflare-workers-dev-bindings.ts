/**
 * `cloudflare:workers` for `DEV_BINDINGS=1 npm run dev`: real D1 and R2 bindings
 * under the vite dev server, so the admin area and the CMS pages can be worked on
 * with content in them.
 *
 * Opt-in, because it starts workerd through wrangler — unavailable in some
 * sandboxes, and slower to boot than a dev server that does not need it.
 *
 * The bindings are wrangler's *local* simulations, persisted in .wrangler/state:
 * nothing written here reaches the live database or bucket. Fill the local copy
 * from production with the commands in the README.
 *
 * CF_ACCESS_AUD is dropped so lib/server/access.ts lets the dev server through
 * without Cloudflare Access, as it does with no bindings at all.
 */
import { getPlatformProxy } from "wrangler";

const proxy = await getPlatformProxy({ persist: true });
const { CF_ACCESS_AUD: _accessAud, ...rest } = proxy.env as Record<string, unknown>;

export const env = rest;
