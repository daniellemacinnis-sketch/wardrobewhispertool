import { expect, test } from 'bun:test';
import { STYLES } from '../src/lib/wardrobe/tools';
import { styleBrandGroups } from '../src/lib/wardrobe/style-brands';

test('Australian brands and retailers take priority in each of the ten styles', () => {
  for (const style of STYLES) {
    const first = styleBrandGroups(style.name)[0];
    expect(first?.title).toBe('Australian brands & retailers first');
    expect((first?.brands.length ?? 0) >= 3).toBe(true);
    expect(first?.brands.some(brand => /retailer/.test(brand.name))).toBe(true);
  }
});