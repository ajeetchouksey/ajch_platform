/**
 * Content pages arrive with their text already in the HTML (scripts/lib/page-body.mjs).
 * It covers the app until the app has drawn its own heading, so a reader never sees the
 * text replaced by a loading skeleton. If the app can't load, the text simply stays.
 */
export function handOverStaticPage() {
  const page = document.getElementById('static-page');
  const root = document.getElementById('root');
  if (!page || !root) return;
  const observer = new MutationObserver(check);
  function check() {
    if (!root!.querySelector('h1')) return;
    observer.disconnect();
    page!.remove();
  }
  observer.observe(root, { childList: true, subtree: true });
}
