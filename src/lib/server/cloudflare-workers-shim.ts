/**
 * Stand-in for `cloudflare:workers` wherever nitro is not running.
 *
 * nitro is build-only and is also off for pass 1 of `npm run build` (see
 * scripts/build.mjs), so under `vite dev` and during prerendering the Workers-only
 * `cloudflare:workers` module has nothing to resolve it and SSR fails at module
 * load. vite.config.ts points that specifier here in both cases; pass 2 builds
 * against the real module.
 *
 * An empty env is safe because prerendering only renders static pages — it never
 * invokes the form handler, which is the sole reader of these bindings. Any code
 * path that does touch a binding still fails loudly rather than silently degrading,
 * because `getDb()` throws outside development when `DB` is absent.
 */
export const env = {};
