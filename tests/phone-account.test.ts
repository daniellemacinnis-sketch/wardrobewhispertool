import { expect, test } from 'bun:test';
import { mergePhoneValues, photoPaths, storedItem, withPhotoLinks } from '../src/lib/wardrobe/phone-account';

const me = 'user-a';

test('saving from the phone leaves website-only tools untouched', () => {
  const current = { 'ww:items:v1': [], 'ww:wishlist:v1': [{ id: 'w1' }], 'ww:style-quiz:v1': { top: 'classic' } };
  const next = mergePhoneValues(current, { 'ww:capsules:v1': [{ id: 'c1' }], 'ww:wishlist:v1': [] }, me);
  expect(next['ww:wishlist:v1']).toEqual([{ id: 'w1' }]);
  expect(next['ww:style-quiz:v1']).toEqual({ top: 'classic' });
  expect(next['ww:capsules:v1']).toEqual([{ id: 'c1' }]);
});

test('a saved piece keeps its private photo path, never a temporary or phone-only link', () => {
  expect(storedItem({ id: 'a', imageStoragePath: `${me}/p1`, imageUrl: 'https://x.test/signed?token=1' })).toEqual({ id: 'a', imageStoragePath: `${me}/p1` });
  expect(storedItem({ id: 'b', imageUrl: 'local:piece.jpg' })).toEqual({ id: 'b' });
  expect(storedItem({ id: 'c', imageUrl: 'https://site.test/sample.png' })).toEqual({ id: 'c', imageUrl: 'https://site.test/sample.png' });
});

test('a photo path in someone else\'s folder is never saved or linked', () => {
  const next = mergePhoneValues({}, { 'ww:items:v1': [{ id: 'a', imageStoragePath: 'user-b/secret' }] }, me);
  expect(next['ww:items:v1']).toEqual([{ id: 'a' }]);
  expect(photoPaths({ 'ww:items:v1': [{ id: 'a', imageStoragePath: 'user-b/secret' }, { id: 'b', imageStoragePath: `${me}/ok` }] }, me)).toEqual([`${me}/ok`]);
});

test('pieces get the temporary link for their own photo', () => {
  const contents = { 'ww:items:v1': [{ id: 'a', imageStoragePath: `${me}/p1` }, { id: 'b' }] };
  expect(withPhotoLinks(contents, new Map([[`${me}/p1`, 'https://x.test/one']]))['ww:items:v1']).toEqual([
    { id: 'a', imageStoragePath: `${me}/p1`, imageUrl: 'https://x.test/one' },
    { id: 'b' },
  ]);
});
