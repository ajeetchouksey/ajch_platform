import { describe, expect, it } from 'vitest';
import { DEFAULT_MODEL_ID, MODELS, PRICE_SOURCES, priceFor, requestCost } from './model-pricing';

const haiku = MODELS.find((m) => m.id === 'claude-haiku-5-5')!;

describe('model prices', () => {
  it('uses the normal price up to and including the limit', () => {
    expect(priceFor(haiku, 100_000).inputPer1M).toBe(0.1);
    expect(requestCost(haiku, 100_000, 1_000)).toBeCloseTo(0.0105);
  });
  it('uses the long-prompt price for the whole request above it', () => {
    expect(requestCost(haiku, 100_001, 1_000)).toBeCloseTo(0.0525005);
  });
  it('has one entry for each model, a source for each provider, and the default', () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) expect(PRICE_SOURCES[m.provider]).toMatch(/^https:/);
    expect(MODELS.some((m) => m.id === DEFAULT_MODEL_ID)).toBe(true);
  });
});
