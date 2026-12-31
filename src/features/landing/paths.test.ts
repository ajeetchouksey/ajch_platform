import { landingPath } from './paths';

describe('landingPath', () => {
  it('matches landing pages, with or without a trailing slash', () => {
    expect(landingPath('/')).toBe('/');
    expect(landingPath('/start/labs')).toBe('/start/labs');
    expect(landingPath('/start/labs/')).toBe('/start/labs');
  });

  it('leaves every other address to the site layout', () => {
    for (const path of ['/blog', '/start', '/start/unknown', '/home', '/toString']) expect(landingPath(path)).toBeNull();
  });
});
