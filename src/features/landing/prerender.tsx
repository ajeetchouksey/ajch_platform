import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import Landing from './Landing';

/** The page as HTML, for scripts/prerender-landing.mjs. */
export function render(path: string) {
  return renderToString(<StaticRouter location={path}><Landing /></StaticRouter>);
}
