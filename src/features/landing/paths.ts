import meta from './meta.json';

/** Each landing page's address, title and description. The build scripts read the same file. */
export const LANDING_META = meta;

export type LandingPath = keyof typeof LANDING_META;

/** The landing page at this address, or null when the normal site layout should render. */
export function landingPath(pathname: string): LandingPath | null {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return Object.hasOwn(LANDING_META, clean) ? (clean as LandingPath) : null;
}
