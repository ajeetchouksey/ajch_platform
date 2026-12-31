import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initGA } from './lib/analytics.ts'
import { landingPath } from './features/landing/paths.ts'
import { preloadLanding } from './features/landing/load.ts'
import { handOverStaticPage } from './lib/static-page.ts'

// Initialise GA4 before React renders so the dataLayer queue is ready.
initGA();

if (landingPath(window.location.pathname)) await preloadLanding().catch(() => {});

handOverStaticPage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
