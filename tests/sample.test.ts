import { expect, test } from 'bun:test';
import { isSampleSelection } from '../src/lib/wardrobe/sample';

test('signed-out sample clothing is labelled', () => {
  expect(isSampleSelection(true, ['seed-black-tunic'])).toBe(true);
});

test('signed-out outfit suggestions containing sample pieces are labelled', () => {
  expect(isSampleSelection(true, ['seed-black-tunic', 'seed-olive-sneakers'])).toBe(true);
  expect(isSampleSelection(true, ['u-private-piece'])).toBe(false);
  expect(isSampleSelection(true, [])).toBe(false);
});

test('signed-in visitors never receive sample labels', () => {
  expect(isSampleSelection(false, ['seed-black-tunic'])).toBe(false);
  expect(isSampleSelection(false, ['seed-black-tunic', 'seed-olive-sneakers'])).toBe(false);
});