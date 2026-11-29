import { expect, test } from 'bun:test';
import { STYLES } from '../src/lib/wardrobe/tools';
import { DEFAULT_QUIZ, QUIZ_QUESTIONS, rankStyles, styleAffinity, quizOutfits } from '../src/lib/wardrobe/style-quiz';
import type { Preferences, WardrobeItem } from '../src/lib/wardrobe/types';

const prefs: Preferences = { preferredColors: [], dislikedCombos: '', comfortPriority: 'high', defaultWeather: 'Mild' };
const item = (id: string, category: WardrobeItem['category'], name: string, pattern: WardrobeItem['pattern'] = 'solid'): WardrobeItem => ({ id, category, name, pattern, color: 'black', colorHex: '#000000', season: 'all', warmth: 'medium', formality: 'casual', createdAt: 0 });

test('every one of the ten existing styles can be the strongest quiz match', () => {
  const reachable = new Set<string>();
  for (let a = 0; a < (QUIZ_QUESTIONS[0]?.options.length ?? 0); a++)
    for (let b = 0; b < (QUIZ_QUESTIONS[1]?.options.length ?? 0); b++)
      for (let c = 0; c < (QUIZ_QUESTIONS[2]?.options.length ?? 0); c++) {
        const top = rankStyles([a, b, c])[0];
        if (top) reachable.add(top.name);
      }
  expect([...reachable].sort()).toEqual(STYLES.map(s => s.name).sort());
});
test('flowing tunic, artisan details and scarf answers recommend Boho', () => {
  expect(rankStyles([1, 0, 0])[0]?.name).toBe('Boho');
});
test('quiet palette, lasting basics and simple earrings recommend Minimalist', () => {
  expect(rankStyles([3, 2, 1])[0]?.name).toBe('Minimalist');
});
test('style scoring favours paisley for Boho and plain pieces for Minimalist', () => {
  const paisley = item('paisley', 'top', 'Paisley tunic', 'print');
  const plain = item('plain', 'top', 'Plain tee');
  expect(styleAffinity(paisley, 'Boho')).toBeGreaterThan(styleAffinity(plain, 'Boho'));
  expect(styleAffinity(plain, 'Minimalist')).toBeGreaterThan(styleAffinity(paisley, 'Minimalist'));
});
test('quiz recommendations use only owned pieces and include footwear', () => {
  const items = [item('top', 'top', 'Cotton tee'), item('bottom', 'bottom', 'Jeans'), item('shoes', 'footwear', 'Sneakers')];
  const outfits = quizOutfits(items, { ...DEFAULT_QUIZ, choices: [0, 5, 5] }, prefs, 42);
  expect(outfits).toHaveLength(1);
  expect(outfits[0]?.itemIds.slice().sort()).toEqual(['bottom', 'shoes', 'top']);
});
test('quiz returns no complete outfits when shoes are missing', () => {
  expect(quizOutfits([item('top', 'top', 'Tee'), item('bottom', 'bottom', 'Jeans')], { ...DEFAULT_QUIZ, choices: [0, 5, 5] }, prefs)).toEqual([]);
});