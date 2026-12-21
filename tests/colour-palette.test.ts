import { expect, test } from 'bun:test';
import {
  COLOUR_QUESTIONS, COMPLIMENT_SWATCHES, DYED_HAIR_INDEX, EMPTY_ANSWERS, PALETTES, SEASONS, QUESTION_COUNT,
  answersComplete, faceFriendlyIds, paletteBadge, paletteGapNames, paletteShare, scoreColourAnswers, type ColourAnswers,
} from '../src/lib/wardrobe/colour-palette';
import { generateOutfit } from '../src/lib/wardrobe/generator';
import type { Preferences, WardrobeItem } from '../src/lib/wardrobe/types';

const prefs: Preferences = { preferredColors: [], dislikedCombos: '', comfortPriority: 'high', defaultWeather: 'Mild' };
const item = (id: string, category: WardrobeItem['category'], colorHex: string): WardrobeItem => ({ id, category, name: id, pattern: 'solid', color: id, colorHex, season: 'all', warmth: 'medium', formality: 'casual', createdAt: 0 });
const answers = (choices: number[], compliments: string[] = [], dyedHair = -1): ColourAnswers => ({ choices, dyedHair, compliments });

test('the quiz has seven questions and a grid of 12 named swatches', () => {
  expect(QUESTION_COUNT).toBe(7);
  expect(COLOUR_QUESTIONS.map((q) => q.options.length)).toEqual([4, 3, 3, 8, 4, 3]);
  expect(COMPLIMENT_SWATCHES).toHaveLength(12);
});

test('every palette has 16 best colours, 4 neutrals, 4 colours to keep away and a metal', () => {
  expect(Object.keys(PALETTES).sort()).toEqual([...SEASONS].sort());
  for (const season of SEASONS) {
    const palette = PALETTES[season];
    expect(palette.best).toHaveLength(16);
    expect(palette.neutrals).toHaveLength(4);
    expect(palette.away).toHaveLength(4);
    expect(palette.metal.length).toBeGreaterThan(0);
    expect(palette.meaning.split('. ')).toHaveLength(2);
    for (const swatch of [...palette.best, ...palette.neutrals, ...palette.away]) expect(swatch.hex).toMatch(/^#[0-9A-F]{6}$/);
    expect(new Set(palette.best.map((s) => s.name)).size).toBe(16);
  }
});

test('each of the 12 seasonal palettes can be reached from the answers', () => {
  const reached = new Set<string>();
  const sizes = COLOUR_QUESTIONS.map((q) => q.options.length);
  const walk = (choices: number[]) => {
    if (choices.length === sizes.length) {
      if (choices[3] === DYED_HAIR_INDEX) return;
      for (const swatch of [undefined, ...COMPLIMENT_SWATCHES]) reached.add(scoreColourAnswers(answers(choices, swatch ? [swatch.name] : [])).season);
      return;
    }
    for (let i = 0; i < (sizes[choices.length] ?? 0); i++) walk([...choices, i]);
  };
  walk([]);
  expect([...reached].sort()).toEqual([...SEASONS].sort());
});

test('green veins, gold, easy tan, auburn hair, hazel eyes and low contrast score warm, deep and soft: True Autumn', () => {
  expect(scoreColourAnswers(answers([1, 1, 2, 5, 1, 2], ['Rust', 'Olive']))).toEqual({ undertone: 'warm', depth: 'deep', clarity: 'soft', season: 'True Autumn' });
});
test('blue veins, silver, black hair, dark eyes and high contrast score cool, deep and bright: True Winter', () => {
  expect(scoreColourAnswers(answers([0, 0, 1, 4, 3, 0], ['Cobalt'])).season).toBe('True Winter');
});
test('coloured hair is scored by the colour chosen in the follow-up question', () => {
  const natural = scoreColourAnswers(answers([1, 1, 2, 5, 1, 2]));
  expect(scoreColourAnswers(answers([1, 1, 2, DYED_HAIR_INDEX, 1, 2], [], 5))).toEqual(natural);
  expect(answersComplete(answers([1, 1, 2, DYED_HAIR_INDEX, 1, 2]))).toBe(false);
  expect(answersComplete(answers([1, 1, 2, DYED_HAIR_INDEX, 1, 2], [], 5))).toBe(true);
  expect(answersComplete(EMPTY_ANSWERS)).toBe(false);
});
test('no more than three compliment colours count', () => {
  const three = scoreColourAnswers(answers([2, 2, 1, 2, 3, 1], ['Coral', 'Peach', 'Mustard']));
  expect(scoreColourAnswers(answers([2, 2, 1, 2, 3, 1], ['Coral', 'Peach', 'Mustard', 'Cobalt', 'Fuchsia']))).toEqual(three);
  expect(answersComplete(answers([2, 2, 1, 2, 3, 1], ['Coral', 'Peach', 'Mustard', 'Cobalt']))).toBe(false);
});

test('each piece gets one badge by nearest colour match', () => {
  const palette = PALETTES['Soft Summer'];
  expect(paletteBadge('#5B9494', palette)).toBe('in');
  expect(paletteBadge('#5a9090', palette)).toBe('in');
  expect(paletteBadge('#8f9399', palette)).toBe('neutral');
  expect(paletteBadge('#101010', palette)).toBe('away');
  expect(paletteBadge('#ff7a10', palette)).toBe('away');
  expect(paletteBadge('oklch(0.63 0.07 195)', palette)).toBe('in');
  expect(paletteBadge('not a colour', palette)).toBe('neutral');
  expect(paletteBadge('#101010', PALETTES['True Winter'])).toBe('neutral');
});
test('the palette share counts pieces in the palette', () => {
  const share = paletteShare([item('a', 'top', '#5B9494'), item('b', 'top', '#101010'), item('c', 'bottom', '#8f9399'), item('d', 'dress', '#C4929B')], PALETTES['Soft Summer']);
  expect(share).toEqual({ in: 2, neutral: 1, away: 1, total: 4, percent: 50 });
});

test('favouring the palette picks tops, dresses and layers from in-palette or neutral pieces first', () => {
  const palette = PALETTES['Soft Summer'];
  const items = [
    item('teal top', 'top', '#5B9494'), item('black top', 'top', '#101010'), item('orange top', 'top', '#ff7a10'),
    item('grey layer', 'layer', '#8f9399'), item('black layer', 'layer', '#101010'),
    item('black trousers', 'bottom', '#101010'), item('black shoes', 'footwear', '#101010'),
  ];
  const preferNearFace = faceFriendlyIds(items, palette);
  expect([...preferNearFace].sort()).toEqual(['grey layer', 'teal top']);
  for (let seed = 1; seed <= 40; seed++) {
    const outfit = generateOutfit({ items, occasion: 'Work', weather: 'Cold', mood: 'Polished', prefs, seed, preferNearFace });
    expect(outfit?.itemIds).toContain('teal top');
    expect(outfit?.itemIds).toContain('grey layer');
    expect(outfit?.itemIds).toContain('black trousers');
  }
  const fallback = generateOutfit({ items: items.filter((i) => i.id !== 'teal top'), occasion: 'Casual', weather: 'Mild', mood: 'Relaxed', prefs, seed: 3, preferNearFace: faceFriendlyIds(items.filter((i) => i.id !== 'teal top'), palette) });
  expect(fallback?.itemIds.some((id) => id.endsWith('top'))).toBe(true);
});

test('missing pieces are named with the palette colours', () => {
  expect(paletteGapNames(PALETTES['Soft Summer']).cardigan).toBe('Soft teal cardigan');
});
