import { expect, test } from 'bun:test';
import { listedInGallery } from '../src/lib/wardrobe/showcase-rules';

test('showcases published from the iPhone app are private share links, never in the public gallery', () => {
  expect(listedInGallery('iphone')).toBe(false);
});

test('showcases published on the website still appear in the public gallery', () => {
  expect(listedInGallery('website')).toBe(true);
});
