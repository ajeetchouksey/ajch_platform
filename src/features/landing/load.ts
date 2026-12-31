import { createElement, lazy, type ComponentType } from 'react';

let ready: ComponentType | null = null;
const Lazy = lazy(() => import('./Landing'));

/** Fetch the landing pages before the first render, so the text already in the HTML is never replaced by a spinner. */
export async function preloadLanding() {
  ready = (await import('./Landing')).default;
}

export const renderLanding = () => createElement(ready ?? Lazy);
