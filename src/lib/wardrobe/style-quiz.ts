import { STYLES } from './tools';
import { generateOutfit, outfitSignature } from './generator';
import type { Outfit, Preferences, WardrobeItem, Occasion, Weather, Mood } from './types';

export type StyleName = typeof STYLES[number]['name'];
type Option = { label: string; styles: readonly StyleName[] };
export const QUIZ_QUESTIONS: { title: string; options: Option[] }[] = [
  { title: 'Which outfit feels most like you?', options: [
    { label: 'Jeans, a tee and sneakers', styles: ['Casual', 'Casual-chic'] },
    { label: 'A flowing tunic with a scarf', styles: ['Boho', 'Romantic'] },
    { label: 'A crisp shirt and structured jacket', styles: ['Smart', 'Tailored', 'Classic'] },
    { label: 'Clean lines in a quiet palette', styles: ['Minimalist'] },
    { label: 'Satin, statement earrings and colour', styles: ['Glamoratti', 'Colour-block'] },
  ] },
  { title: 'What catches your eye first?', options: [
    { label: 'Florals, draping and delicate details', styles: ['Romantic', 'Boho'] },
    { label: 'Bold, contrasting colours', styles: ['Colour-block'] },
    { label: 'Beautiful basics that last', styles: ['Classic', 'Minimalist', 'Casual-chic'] },
    { label: 'Precise shapes and sharp tailoring', styles: ['Tailored', 'Smart'] },
    { label: 'Shine and a little drama', styles: ['Glamoratti'] },
    { label: 'Soft, easy everyday fabrics', styles: ['Casual'] },
  ] },
  { title: 'Your finishing touch?', options: [
    { label: 'A printed scarf or artisan jewellery', styles: ['Boho'] },
    { label: 'Simple earrings, nothing extra', styles: ['Minimalist', 'Smart'] },
    { label: 'Something delicate and pretty', styles: ['Romantic'] },
    { label: 'Statement earrings or a bright accent', styles: ['Glamoratti', 'Colour-block'] },
    { label: 'A classic belt or timeless shoes', styles: ['Classic', 'Tailored'] },
    { label: 'Comfortable shoes with an elevated layer', styles: ['Casual', 'Casual-chic'] },
  ] },
];
export type QuizAnswers = { choices: number[]; occasion: Occasion; weather: Weather; comfort: Preferences['comfortPriority'] };
export const DEFAULT_QUIZ: QuizAnswers = { choices: [], occasion: 'Casual', weather: 'Mild', comfort: 'high' };

export function rankStyles(choices: number[]) {
  return STYLES.map(style => ({ ...style, score: QUIZ_QUESTIONS.reduce((score, q, i) => {
    const index = choices[i];
    const option = index === undefined ? undefined : q.options[index];
    return score + (option?.styles.includes(style.name) ? 1 : 0);
  }, 0) })).sort((a, b) => b.score - a.score);
}

export function styleAffinity(item: WardrobeItem, style: StyleName): number {
  const name = item.name.toLowerCase();
  const neutral = /black|white|ivory|cream|charcoal|grey|gray|navy|beige/.test(item.color.toLowerCase());
  switch (style) {
    case 'Casual': return (item.formality === 'casual' ? 3 : 0) + (/denim|jeans|tee|sneaker|knit/.test(name) ? 3 : 0);
    case 'Boho': return (item.pattern === 'print' ? 3 : 0) + (/tunic|paisley|scarf|flow|suede/.test(name) ? 4 : 0);
    case 'Smart': return (item.formality !== 'casual' ? 3 : 0) + (/shirt|trouser|loafer|blazer/.test(name) ? 3 : 0);
    case 'Minimalist': return (item.pattern === 'solid' ? 3 : -3) + (neutral ? 3 : 0);
    case 'Romantic': return (/floral|rose|drap|satin|pearl|skirt/.test(name) ? 5 : 0) + (/rose|pink/.test(item.color) ? 3 : 0);
    case 'Casual-chic': return (item.formality === 'smart-casual' ? 3 : 0) + (/stripe|blazer|flat|denim/.test(name) ? 4 : 0);
    case 'Glamoratti': return (item.formality === 'polished' ? 3 : 0) + (/satin|statement|earring|heel|silk/.test(name) ? 5 : 0);
    case 'Tailored': return (/tailor|structur|blazer|pleat|trouser|belt/.test(name) ? 5 : 0) + (item.formality === 'polished' ? 3 : 0);
    case 'Colour-block': return (!neutral && item.pattern === 'solid' ? 6 : 0) + (item.pattern === 'print' ? -2 : 0);
    case 'Classic': return (neutral ? 2 : 0) + (/trench|shirt|loafer|cardigan|stripe/.test(name) ? 5 : 0);
  }
}

export function quizOutfits(items: WardrobeItem[], answers: QuizAnswers, prefs: Preferences, seed = 1): Outfit[] {
  const style = rankStyles(answers.choices)[0];
  if (!style) return [];
  const mood: Mood = ['Boho', 'Romantic', 'Colour-block'].includes(style.name) ? 'Creative' : style.name === 'Minimalist' ? 'Minimal' : ['Casual', 'Casual-chic'].includes(style.name) ? 'Relaxed' : 'Polished';
  const seen = new Set<string>();
  const candidates: { outfit: Outfit; score: number }[] = [];
  const byId = new Map(items.map(item => [item.id, item]));
  for (let i = 0; i < 60; i++) {
    const outfit = generateOutfit({ items, occasion: answers.occasion, weather: answers.weather, mood, prefs: { ...prefs, comfortPriority: answers.comfort }, seed: seed + i, avoidSignatures: seen });
    if (!outfit) continue;
    // A complete quiz recommendation needs shoes as well as a clothing base.
    const pieces = outfit.itemIds.flatMap(id => { const item = byId.get(id); return item ? [item] : []; });
    if (!pieces.some(item => item.category === 'footwear')) continue;
    seen.add(outfitSignature(outfit));
    const score = pieces.reduce((s, item) => s + styleAffinity(item, style.name) + (answers.comfort === 'high' && /sneaker|flat|soft|stretch|drawstring/.test(item.name.toLowerCase()) ? 4 : 0), 0) / pieces.length;
    candidates.push({ outfit: { ...outfit, rationale: `${style.name} inspiration: ${style.influences.toLowerCase()}. ${outfit.rationale}` }, score });
  }
  return candidates.sort((a, b) => b.score - a.score).slice(0, 3).map(c => c.outfit);
}