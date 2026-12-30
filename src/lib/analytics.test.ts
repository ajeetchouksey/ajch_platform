import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('initGA', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST');
    window.dataLayer = [];
  });

  it('queues real Arguments objects, the only form gtag.js documents', async () => {
    const { initGA, trackPageView } = await import('./analytics');
    initGA();
    trackPageView('/blog');
    expect(window.dataLayer).toHaveLength(3);
    for (const entry of window.dataLayer) {
      expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]');
    }
    expect(Array.from(window.dataLayer[2] as ArrayLike<unknown>)).toEqual(['config', 'G-TEST', { page_path: '/blog' }]);
  });
});
