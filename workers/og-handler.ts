/**
 * aarya-og — Cloudflare Worker
 *
 * Passes every request through to the site unchanged.
 *
 * It used to answer crawlers with a small Open Graph page of its own. That is no
 * longer needed, because scripts/generate-og-shells.mjs now writes the right title,
 * description and canonical URL into each page at build time. It was also harmful:
 * the pattern included Googlebot and bingbot, and the reply was an empty page marked
 * `noindex`, which tells search engines to drop the whole site.
 *
 * Never serve search engines a different page from the one visitors get.
 *
 * Deploy: npx wrangler deploy --config wrangler.og.toml
 */
export default {
  async fetch(request: Request): Promise<Response> {
    return fetch(request);
  },
} satisfies ExportedHandler;
