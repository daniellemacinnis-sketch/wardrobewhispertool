import { expect, test } from 'bun:test';
import {
  DENIM_COLOURS, POPULAR_CUT_IDS, STANDARD_COLOURS, STARTER_CUTS, canEditItem, coloursFor, makeStarterItems,
  nextStarterPrompt, popularCuts, selectionCount, starterCut, staysStarter, toggleColour,
} from '../src/lib/wardrobe/starter';
import { STARTER_ART } from '../src/lib/wardrobe/starter-art';
import type { WardrobeItem } from '../src/lib/wardrobe/types';

const BLACK = { name: 'Black', hex: '#141414' };
const NAVY = { name: 'Navy', hex: '#1f2b40' };

test('the library holds 27 cuts, each with its own drawing', () => {
  expect(STARTER_CUTS).toHaveLength(27);
  expect(new Set(STARTER_CUTS.map((cut) => cut.id)).size).toBe(27);
  for (const cut of STARTER_CUTS) expect(STARTER_ART[cut.id]?.body.length ?? 0).toBeGreaterThan(0);
  const count = (group: string) => STARTER_CUTS.filter((cut) => cut.group === group).length;
  expect([count('Tops'), count('Bottoms'), count('Dresses'), count('Layers'), count('Shoes')]).toEqual([6, 6, 6, 4, 5]);
});

test('the first view offers the 12 most owned basics', () => {
  expect(POPULAR_CUT_IDS).toHaveLength(12);
  expect(popularCuts().map((cut) => cut.label)).toEqual(['Crew-neck t-shirt', 'Button-up shirt', 'Crew-neck jumper', 'Cardigan', 'Straight-leg jeans', 'Tailored trousers', 'Wrap dress', 'Shift dress', 'Blazer', 'Trench coat', 'White sneakers', 'Ankle boots']);
});

test('jeans offer denim colours and everything else the five standard colours', () => {
  const jeans = STARTER_CUTS.filter((cut) => cut.type === 'jeans');
  expect(jeans).toHaveLength(2);
  for (const cut of jeans) expect(coloursFor(cut).map((c) => c.name)).toEqual(['Light denim', 'Mid denim', 'Dark denim', 'Black', 'White']);
  const blazer = starterCut('blazer');
  expect(blazer && coloursFor(blazer).map((c) => c.name)).toEqual(['Black', 'White', 'Navy', 'Grey', 'Camel']);
  expect(DENIM_COLOURS).toHaveLength(5);
  expect(STANDARD_COLOURS).toHaveLength(5);
});

test('one cut can be chosen in several colours and all are added in one go as starter pieces', () => {
  let selection = toggleColour({}, 'crew-tee', BLACK);
  selection = toggleColour(selection, 'crew-tee', NAVY);
  selection = toggleColour(selection, 'blazer', NAVY);
  expect(selectionCount(selection)).toBe(3);
  const added = makeStarterItems(selection, [], 1000);
  expect(added.map((item) => item.name)).toEqual(['Black crew-neck t-shirt', 'Navy crew-neck t-shirt', 'Navy blazer']);
  expect(added.every((item) => item.starter && item.cut && item.garmentType && !item.imageUrl)).toBe(true);
  expect(added[0]).toMatchObject({ category: 'top', color: 'black', colorHex: '#141414', cut: 'crew-tee', garmentType: 't-shirt' });
  expect(new Set(added.map((item) => item.id)).size).toBe(3);
  expect(selectionCount(toggleColour(selection, 'blazer', NAVY))).toBe(2);
});

test('a basic already owned in that colour is not added twice', () => {
  const owned = makeStarterItems({ 'crew-tee': [BLACK] }, [], 1);
  const again = makeStarterItems({ 'crew-tee': [BLACK, NAVY] }, owned, 2);
  expect(again.map((item) => item.name)).toEqual(['Navy crew-neck t-shirt']);
});

test('guests can change pieces they added but never the sample pieces', () => {
  expect(canEditItem(null, { id: 'seed-black-tunic' })).toBe(false);
  expect(canEditItem(null, { id: 'starter-blazer-navy-abc' })).toBe(true);
  expect(canEditItem('owner-a', { id: 'seed-black-tunic' })).toBe(true);
});

test('replacing the drawing with a photo removes the starter flag', () => {
  expect(staysStarter(true, undefined)).toBe(true);
  expect(staysStarter(true, 'data:image/png;base64,AAAA')).toBe(false);
  expect(staysStarter(undefined, undefined)).toBe(false);
});

test('each starter piece is asked about once, and photographed pieces never', () => {
  const [tee, blazer] = makeStarterItems({ 'crew-tee': [BLACK], blazer: [NAVY] }, [], 5) as [WardrobeItem, WardrobeItem];
  const mine: WardrobeItem = { ...tee, id: 'u-1', starter: false, imageUrl: 'https://example.test/a.png' };
  const byId = { [tee.id]: tee, [blazer.id]: blazer, [mine.id]: mine };
  const ids = [mine.id, tee.id, blazer.id];
  expect(nextStarterPrompt(ids, byId, [])?.id).toBe(tee.id);
  expect(nextStarterPrompt(ids, byId, [tee.id])?.id).toBe(blazer.id);
  expect(nextStarterPrompt(ids, byId, [tee.id, blazer.id])).toBeNull();
});
