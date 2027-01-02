import pricing from '@/data/model-pricing.json';

/** One list of models and prices for every tool. Update src/data/model-pricing.json, and its date, from the providers' own pages. */
export interface Price {
  /** USD per million tokens, list price */
  inputPer1M: number;
  outputPer1M: number;
}

export interface Model extends Price {
  id: string;
  label: string;
  provider: string;
  contextWindow: number;
  /** A higher price for the whole request once the prompt has more than `over` tokens. */
  longPrompt?: Price & { over: number };
}

export const MODELS: Model[] = pricing.models;
export const DEFAULT_MODEL_ID = 'claude-sonnet-5-6';
export const PRICE_SOURCES: Record<string, string> = pricing.sources;
export const PRICES_CHECKED = new Date(pricing.lastUpdated).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export function priceFor(model: Model, inputTokens: number): Price {
  return model.longPrompt && inputTokens > model.longPrompt.over ? model.longPrompt : model;
}

/** USD for one request. */
export function requestCost(model: Model, inputTokens: number, outputTokens: number): number {
  const { inputPer1M, outputPer1M } = priceFor(model, inputTokens);
  return (inputTokens * inputPer1M + outputTokens * outputPer1M) / 1_000_000;
}
