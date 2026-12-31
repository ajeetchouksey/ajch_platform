/**
 * prerender-landing.mjs
 *
 * Runs last in `npm run build`, after generate-og-shells.mjs has used the clean
 * dist/index.html as its template. Writes each landing page's text and links
 * into its HTML, so search engines and AI assistants that don't run JavaScript
 * can read it.
 *
 * dist/index.html is also what Cloudflare Pages serves for every other address
 * (public/_redirects), so a one-line script empties it anywhere except "/".
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'vite';
import landing from '../src/features/landing/meta.json' with { type: 'json' };
import { SITE, renderShell, shellFile } from './lib/page-meta.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const out = join(root, 'node_modules', '.landing-prerender');
const ROOT = '<div id="root"></div>';
// Everywhere except "/", this HTML is only the shell of another page.
const GUARD = `<script>if(location.pathname!=='/')document.getElementById('root').textContent=''</script>`;

/** Throws if the template changed, so a page can't silently ship empty. */
export function fillRoot(html, path, body) {
  if (!html.includes(ROOT)) throw new Error(`prerender-landing: no empty #root in dist/index.html for ${path}`);
  return html.replace(ROOT, () => `<div id="root">${body}</div>${path === '/' ? GUARD : ''}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await build({
    root, logLevel: 'warn',
    // Bundle the shared UI too, so this runs the same code the browser gets.
    ssr: { noExternal: ['@aaryaai/brand'] },
    build: { ssr: 'src/features/landing/prerender.tsx', outDir: out, emptyOutDir: true, copyPublicDir: false },
  });
  const { render } = await import(pathToFileURL(join(out, 'prerender.js')).href);
  const template = readFileSync(join(dist, 'index.html'), 'utf-8');
  for (const [path, { title, description }] of Object.entries(landing)) {
    const file = join(dist, path === '/' ? 'index.html' : shellFile(path.slice(1)));
    mkdirSync(dirname(file), { recursive: true });
    const shell = renderShell(template, { url: SITE + path, title, description, type: 'website' });
    writeFileSync(file, fillRoot(shell, path, render(path)));
  }
  rmSync(out, { recursive: true, force: true });
  console.log(`✓ prerender-landing: ${Object.keys(landing).length} pages`);
}
