/**
 * aarya-og — Cloudflare Worker
 *
 * Sends the old /roleprep addresses to Role Prep's own site, and passes every other
 * request through unchanged.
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
const ROLEPREP_URL = 'https://roleprep.aaryaai.dev';

export default {
  async fetch(request: Request): Promise<Response> {
    // Role Prep moved to its own app. Every /roleprep URL (including the retired
    // job-ad pack and question pages) goes to its home there, for people and bots.
    const { pathname } = new URL(request.url);
    if (pathname === '/roleprep' || pathname.startsWith('/roleprep/')) {
      return Response.redirect(`${ROLEPREP_URL}/`, 301);
    }
    return fetch(request);
  },
} satisfies ExportedHandler;
