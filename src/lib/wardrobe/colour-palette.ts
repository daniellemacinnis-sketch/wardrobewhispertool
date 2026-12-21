import type { WardrobeItem } from './types';

export type Undertone = 'warm' | 'cool' | 'neutral';
export type Depth = 'light' | 'deep';
export type Clarity = 'soft' | 'bright';
export type Swatch = { name: string; hex: string };
export type PaletteBadge = 'in' | 'neutral' | 'away';
export const BADGE_LABELS: Record<PaletteBadge, string> = { in: 'In my palette', neutral: 'Neutral', away: 'Best away from the face' };
export const PALETTE_KEY = 'ww:colour-palette:v1';
export const FAVOUR_PALETTE_KEY = 'ww:favour-palette:v1';
export const DRAPING_NOTE = 'This is a starting point from your answers, not a professional colour draping.';
export const PALETTE_BYLINE = 'Wardrobe Whisper by Small Biz Prompt Shop';

type Weights = { u?: number; d?: number; c?: number };
type Option = Weights & { label: string };

const HAIR: Option[] = [
  { label: 'Very light or platinum', d: -2 },
  { label: 'Golden or strawberry blonde', u: 1, d: -1 },
  { label: 'Light to mid brown' },
  { label: 'Dark brown', d: 2 },
  { label: 'Black', u: -1, d: 2, c: 1 },
  { label: 'Red or auburn', u: 2, d: 1 },
  { label: 'Grey, silver or white', u: -1, d: -1, c: -1 },
];
export const DYED_HAIR_INDEX = HAIR.length;
export const DYED_HAIR_TITLE = 'What colour is it now?';
export const DYED_HAIR_OPTIONS = HAIR.map((option) => option.label);

export const COLOUR_QUESTIONS: { title: string; options: Option[] }[] = [
  { title: 'Look at the veins on your inner wrist in daylight. What colour are they?', options: [
    { label: 'Mostly blue or purple', u: -2 }, { label: 'Mostly green', u: 2 }, { label: 'A mix of both' }, { label: "I can't tell" },
  ] },
  { title: 'Which jewellery flatters you more?', options: [
    { label: 'Silver', u: -2 }, { label: 'Gold', u: 2 }, { label: 'Both equally' },
  ] },
  { title: 'How does your skin react to sun?', options: [
    { label: 'Burns easily', u: -1, d: -1 }, { label: 'Burns, then tans' }, { label: 'Tans easily', u: 1, d: 1 },
  ] },
  { title: 'What is your hair colour now?', options: [...HAIR, { label: 'I colour it' }] },
  { title: 'What is your eye colour?', options: [
    { label: 'Blue or grey', u: -1, d: -1, c: 1 }, { label: 'Green or hazel', u: 1 }, { label: 'Light brown', u: 1, c: -1 }, { label: 'Dark brown', d: 1 },
  ] },
  { title: 'How much contrast is there between your hair and skin?', options: [
    { label: 'High', c: 2, d: 1 }, { label: 'Medium' }, { label: 'Low', c: -2 },
  ] },
];
export const COMPLIMENT_TITLE = 'Which colours bring you compliments?';
export const COMPLIMENT_LIMIT = 3;
export const COMPLIMENT_SWATCHES: (Swatch & Required<Weights>)[] = [
  { name: 'Coral', hex: '#F2725E', u: 1, d: -1, c: 1 },
  { name: 'Peach', hex: '#F7C09A', u: 1, d: -1, c: -1 },
  { name: 'Mustard', hex: '#D2A12C', u: 1, d: 1, c: -1 },
  { name: 'Rust', hex: '#A94A20', u: 1, d: 1, c: -1 },
  { name: 'Olive', hex: '#6B7A3A', u: 1, d: 1, c: -1 },
  { name: 'Tomato red', hex: '#D9402B', u: 1, d: 0, c: 1 },
  { name: 'Dusty rose', hex: '#C9929B', u: -1, d: -1, c: -1 },
  { name: 'Lavender', hex: '#B7A5DB', u: -1, d: -1, c: -1 },
  { name: 'Powder blue', hex: '#A9C8E8', u: -1, d: -1, c: 0 },
  { name: 'Cobalt', hex: '#1F4BD1', u: -1, d: 1, c: 1 },
  { name: 'Emerald', hex: '#009B6B', u: -1, d: 1, c: 1 },
  { name: 'Fuchsia', hex: '#D61F8C', u: -1, d: 0, c: 1 },
];
export const QUESTION_COUNT = COLOUR_QUESTIONS.length + 1;

/** choices holds one option index per question (-1 until answered); dyedHair is the colour chosen after "I colour it". */
export type ColourAnswers = { choices: number[]; dyedHair: number; compliments: string[] };
export const EMPTY_ANSWERS: ColourAnswers = { choices: COLOUR_QUESTIONS.map(() => -1), dyedHair: -1, compliments: [] };

export const SEASONS = ['Light Spring', 'True Spring', 'Bright Spring', 'Light Summer', 'True Summer', 'Soft Summer', 'Soft Autumn', 'True Autumn', 'Deep Autumn', 'Deep Winter', 'True Winter', 'Bright Winter'] as const;
export type Season = typeof SEASONS[number];
export type Palette = { name: Season; meaning: string; best: Swatch[]; neutrals: Swatch[]; away: Swatch[]; metal: string };
export type ColourResult = { undertone: Undertone; depth: Depth; clarity: Clarity; season: Season };
export type SavedPalette = { answers: ColourAnswers; result: ColourResult; savedAt: string };

const SEASON_MAP: Record<Undertone, Record<Depth, Record<Clarity, Season>>> = {
  warm: { light: { bright: 'True Spring', soft: 'Light Spring' }, deep: { bright: 'Deep Autumn', soft: 'True Autumn' } },
  cool: { light: { bright: 'Light Summer', soft: 'True Summer' }, deep: { bright: 'True Winter', soft: 'Deep Winter' } },
  neutral: { light: { bright: 'Bright Spring', soft: 'Soft Summer' }, deep: { bright: 'Bright Winter', soft: 'Soft Autumn' } },
};

export function answerComplete(answers: ColourAnswers, step: number) {
  if (step >= COLOUR_QUESTIONS.length) return answers.compliments.length <= COMPLIMENT_LIMIT;
  const choice = answers.choices[step] ?? -1;
  const question = COLOUR_QUESTIONS[step];
  if (!question || choice < 0 || choice >= question.options.length) return false;
  if (step === 3 && choice === DYED_HAIR_INDEX) return answers.dyedHair >= 0 && answers.dyedHair < HAIR.length;
  return true;
}
export function answersComplete(answers: ColourAnswers) {
  return Array.from({ length: QUESTION_COUNT }, (_, step) => answerComplete(answers, step)).every(Boolean);
}

export function scoreColourAnswers(answers: ColourAnswers): ColourResult {
  let u = 0; let d = 0; let c = 0;
  const add = (w: Weights | undefined) => { u += w?.u ?? 0; d += w?.d ?? 0; c += w?.c ?? 0; };
  COLOUR_QUESTIONS.forEach((question, index) => {
    const choice = answers.choices[index] ?? -1;
    if (index === 3 && choice === DYED_HAIR_INDEX) add(HAIR[answers.dyedHair]);
    else add(question.options[choice]);
  });
  for (const name of answers.compliments.slice(0, COMPLIMENT_LIMIT)) add(COMPLIMENT_SWATCHES.find((swatch) => swatch.name === name));
  const undertone: Undertone = u >= 2 ? 'warm' : u <= -2 ? 'cool' : 'neutral';
  const depth: Depth = d >= 1 ? 'deep' : 'light';
  const clarity: Clarity = c >= 1 ? 'bright' : 'soft';
  return { undertone, depth, clarity, season: SEASON_MAP[undertone][depth][clarity] };
}

const list = (text: string): Swatch[] => text.split(', ').map((entry) => { const [name = '', hex = ''] = entry.split(' #'); return { name, hex: `#${hex}` }; });
const BLACK = 'Black #111111';
const def = (name: Season, meaning: string, best: string, neutrals: string, away: string, metal: string): Palette => ({ name, meaning, best: list(best), neutrals: list(neutrals), away: list(away), metal });

const PALETTE_LIST: Palette[] = [
  def('Light Spring', 'Your colouring is warm, light and fresh. Delicate, sunny colours brighten your face, while dark or heavy shades can overpower it.',
    'Peach #F7C6A3, Light coral #F4978E, Apricot #F9B27C, Buttercup #F6D76B, Shell pink #F6B8B0, Melon #F7A072, Light aqua #8FD6CF, Soft turquoise #5EC4BD, Spring green #A8D58A, Mint leaf #B7E0B0, Periwinkle #8FA6E0, Cornflower #9DB8E8, Warm lilac #C3A6D8, Light poppy #EE6A5F, Sea green #6FC2A0, Salmon pink #F88F8F',
    'Ivory #FBF3E0, Light camel #D2B48C, Warm stone #C9BBA5, Light warm grey #B9B2A6', `${BLACK}, Burgundy #6B1F2E, Charcoal #36393E, Deep plum #4B2142`, 'Light gold'),
  def('True Spring', 'Your colouring is warm, clear and lively. Golden, sunlit colours suit you best, while cool or dusty shades can make you look tired.',
    'Coral #FF6F5B, Tomato red #E8432E, Golden yellow #F7C52B, Tangerine #F58A1F, Warm turquoise #1FB5AD, Kelly green #3FA34D, Leaf green #7AB648, Peach #F6B48A, Salmon #F88772, Aqua #49C5C9, Periwinkle blue #6C86D6, Warm violet #8A5CB8, Apple green #9CCB3B, Poppy #EC5A3C, Light teal #2E9E96, Honey #E0A534',
    'Cream #FAF0D7, Camel #C19A6B, Golden brown #8B5E34, Warm navy #2F4A73', `${BLACK}, Icy grey #D9DEE4, Burgundy #6B1F2E, Dusty mauve #A8849A`, 'Yellow gold'),
  def('Bright Spring', 'Your colouring is clear and vivid with a touch of warmth. Bright, saturated colours match your natural sparkle, while muted shades can dull it.',
    'Hot coral #FF5A4F, Bright poppy #F0322D, Sunshine yellow #FFD21F, Mango #FF9A1F, Bright turquoise #00B7C2, Emerald green #00A86B, Lime green #8ED12F, Hot pink #FF4F93, Bright aqua #19C9D6, Cobalt blue #2456C9, Bright violet #7B45D1, Warm fuchsia #E83A8C, Watermelon #FB5870, Jade #00A58A, Clear peach #FFB184, Royal periwinkle #5873E0',
    'Soft white #FAF6EA, Golden tan #C49A62, Charcoal #3D3D40, Bright navy #1F3A7A', 'Dusty rose #C99AA0, Muted olive #7A7548, Taupe grey #A39A8E, Dusty mauve #A8849A', 'Shiny yellow gold'),
  def('Light Summer', 'Your colouring is cool, light and gentle. Soft pastels with a cool base flatter you, while dark or earthy shades can look heavy.',
    'Powder blue #A9C8E8, Soft rose pink #F0A6B8, Lavender #B9A6DC, Sky blue #8DBBE6, Light periwinkle #A3B0E3, Cool mint #A8DCCB, Soft aqua #8FD0D3, Pale lemon #F5EDA8, Rose #E0879F, Watermelon pink #EE7B92, Soft orchid #C99AD3, Sea green #7CC3AE, Cornflower blue #7C9BDA, Pastel pink #F6C6D2, Soft mauve #C3A0BE, Light strawberry #E86A80',
    'Soft white #F6F4EF, Dove grey #B7BCC4, Rose beige #D8C3BA, Grey blue #6E84A3', `${BLACK}, Rust #A94A20, Mustard #C99A2E, Dark chocolate #4A2F23`, 'Silver'),
  def('True Summer', 'Your colouring is cool and softly blended. Cool, slightly muted colours look elegant on you, while warm or fiery shades can clash with your skin.',
    'Dusty rose #C9879B, Soft raspberry #C2577A, Slate blue #6D8CB0, Denim blue #5C7FA8, Soft teal #4F9A9A, Lavender #A898CF, Periwinkle #8C9AD4, Rose pink #E090AA, Soft plum #8E5C86, Soft turquoise #6DB3B8, Spruce #4A8A80, Mauve #B58CA8, Powder blue #A5C0DE, Soft fuchsia #C860A0, Soft cherry #B84A63, Cool jade #6BB09A',
    'Soft white #F6F4EF, Cool grey #9DA3AB, Cocoa taupe #8C7B78, Soft navy #3A4A6B', `${BLACK}, Orange #F07A1F, Mustard #C99A2E, Tomato red #E8432E`, 'Silver'),
  def('Soft Summer', 'Your colouring is gentle and muted with a cool lean. Smoky, greyed colours blend beautifully with you, while very bright shades can wear you.',
    'Dusty rose #C4929B, Soft mauve #B090A6, Sage green #9CAF94, Slate blue #7088A6, Soft teal #5B9494, Dusty lavender #A69BC0, Storm blue #5F7896, Antique rose #B5757E, Soft burgundy #8C4A5C, Eucalyptus #7FA08C, Soft periwinkle #929CC8, Soft plum #86607F, Misty aqua #9CC4C0, Muted raspberry #B0586F, Powder blue #A9BED4, Soft jade #6FA590',
    'Soft white #F2EFE9, Pewter grey #8E9299, Taupe #A3978C, Charcoal blue #46505E', `${BLACK}, Bright orange #FF7A1A, Sunshine yellow #FFD21F, Tomato red #E8432E`, 'Brushed silver'),
  def('Soft Autumn', 'Your colouring is gentle and muted with a warm lean. Soft, earthy colours give you a healthy glow, while stark or icy shades can look harsh.',
    'Sage #A3A77E, Soft olive #8A8B55, Salmon rose #D98C7A, Soft terracotta #C47A5A, Muted teal #4E8C87, Soft gold #D9B45A, Moss #6E7B4B, Dusty peach #E8B595, Warm rose #C47878, Soft jade #7FA88F, Dusty turquoise #6FA9A6, Soft aubergine #6E4C62, Rosewood #A8646A, Light moss #B5C08A, Honey #D29A4A, Cinnamon #B06A45',
    'Cream #F4EBD7, Camel #C19A6B, Warm taupe #9C8A76, Coffee #6B4F3A', `${BLACK}, Hot pink #FF4F93, Icy blue #CFE4F5, Pure white #FFFFFF`, 'Brushed gold'),
  def('True Autumn', 'Your colouring is warm, rich and golden. Earthy, spiced colours bring you to life, while cool or icy shades can drain your skin.',
    'Rust #B5532A, Mustard #D2A12C, Olive #7A7A32, Terracotta #C8643C, Pumpkin #E0792B, Forest green #3F6B3A, Teal #1F7A78, Tomato red #D4452A, Moss green #6B7D34, Burnt orange #CC5A1E, Deep turquoise #1E8C8A, Marigold #EFAE2B, Brick red #A63A2A, Warm coral #E5744F, Peacock blue #1F6C85, Khaki #A39A5B',
    'Cream #F4EBD7, Camel #C19A6B, Chocolate brown #5A3A28, Dark olive #4A4A2A', `${BLACK}, Fuchsia #D81B7A, Icy pink #F7D6E2, Pale lavender #D6CCEB`, 'Antique gold'),
  def('Deep Autumn', 'Your colouring is deep and rich with a warm lean. Dark, earthy colours match your natural strength, while pale pastels can wash you out.',
    'Deep teal #0F5E63, Oxblood #6E1F25, Forest green #2F5233, Rust #A8481F, Burnt orange #C65A1B, Deep gold #C6952A, Olive #6B6B2A, Tomato red #C93A26, Aubergine #4A2545, Terracotta #B85C38, Pine green #1F5A44, Deep turquoise #147C80, Mulberry #7A2C4F, Mahogany #7A3B2E, Deep peacock #17536B, Deep coral #D9603F',
    'Cream #F4EBD7, Camel #B88A55, Dark chocolate #3E2A20, Dark olive #3F4026', 'Pastel pink #F6C6D2, Powder blue #A9C8E8, Lavender #B9A6DC, Icy grey #D9DEE4', 'Rich gold'),
  def('Deep Winter', 'Your colouring is deep and striking with a cool lean. Dark, jewel-like colours suit your strong features, while soft, warm shades can look muddy.',
    'Burgundy #6B1F3A, Deep emerald #0B6B4F, Royal blue #1F3FA6, Pine green #0F4A3C, True red #C81E2D, Blackberry #4A1F4F, Deep fuchsia #B01E72, Deep teal #0B5A66, Cranberry #9E1B3C, Royal purple #4F2A8C, Sapphire #1A4C9C, Raspberry #C2255C, Icy pink #F3D9E6, Icy lemon #F5F2B8, Cobalt #2350C2, Forest green #17503A',
    `Pure white #FFFFFF, Charcoal #36393E, ${BLACK}, Midnight navy #141E3C`, 'Peach #F7C6A3, Camel #C19A6B, Mustard #D2A12C, Sage #A3A77E', 'Silver'),
  def('True Winter', 'Your colouring is cool, clear and high in contrast. Crisp, pure colours and sharp contrasts look right on you, while warm, earthy shades can look dull.',
    'Cherry red #C8102E, Royal blue #1E40B5, Emerald #009B6B, Fuchsia #D61F8C, Cobalt #1A4FD0, Royal purple #5B2BA8, Icy pink #F5D7E6, Icy blue #D3E6F7, Hot pink #F0388C, Pine green #0C5B48, Magenta #B8176E, Sapphire #184AA0, Icy lemon #F6F3B5, Cool teal #0A7C86, Raspberry #C0245C, Indigo #33308C',
    `Pure white #FFFFFF, Cool grey #8E949C, ${BLACK}, Navy #141E3C`, 'Orange #F07A1F, Mustard #D2A12C, Rust #A94A20, Warm beige #D8C3A5', 'Silver'),
  def('Bright Winter', 'Your colouring is vivid and clear with a cool lean. Bold, saturated colours match your brightness, while dusty or muted shades can flatten it.',
    'Hot pink #FF2E8B, Electric blue #1456E0, Emerald #00A572, True red #E01A2B, Vivid purple #6A2FD0, Fuchsia #E0218A, Peacock turquoise #00A3B5, Lemon yellow #FCE83A, Cobalt #1F4BD1, Bright green #12B25A, Magenta #C4127A, Icy pink #F5D7E6, Icy aqua #CFF1F1, Cerise #DE3163, Royal blue #1E3FAE, Icy violet #DDD3F5',
    `Pure white #FFFFFF, Charcoal #36393E, ${BLACK}, Bright navy #17246B`, 'Dusty rose #C99AA0, Sage #A3A77E, Camel #C19A6B, Mustard #D2A12C', 'Bright silver'),
];
export const PALETTES = Object.fromEntries(PALETTE_LIST.map((palette) => [palette.name, palette])) as Record<Season, Palette>;
export const SAMPLE_SEASON: Season = 'Soft Summer';

export function paletteFor(saved: SavedPalette | null | undefined): Palette | null {
  const season = saved?.result?.season;
  return season && season in PALETTES ? PALETTES[season] : null;
}

type Lab = [number, number, number];
function linearToLab(r: number, g: number, b: number): Lab {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
/** Reads the hex or oklch() colour stored on a piece into OKLab; null when it is neither. */
export function parseColour(value: string): Lab | null {
  const text = value.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text)?.[1];
  if (hex) {
    const full = hex.length === 3 ? hex.split('').map((ch) => ch + ch).join('') : hex;
    const channel = (at: number) => { const v = parseInt(full.slice(at, at + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return linearToLab(channel(0), channel(2), channel(4));
  }
  const oklch = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(text);
  if (oklch) {
    const lightness = Number(oklch[1]) / (oklch[2] ? 100 : 1);
    const chroma = Number(oklch[3]);
    const hue = Number(oklch[4]) * Math.PI / 180;
    return [lightness, chroma * Math.cos(hue), chroma * Math.sin(hue)];
  }
  return null;
}
function distance(a: Lab, b: Lab) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }

/** One badge per piece: whichever palette group holds the colour nearest to the piece's stored colour. */
export function paletteBadge(colour: string, palette: Palette): PaletteBadge {
  const lab = parseColour(colour);
  if (!lab) return 'neutral';
  let nearest: PaletteBadge = 'neutral'; let shortest = Infinity;
  for (const [badge, swatches] of [['in', palette.best], ['neutral', palette.neutrals], ['away', palette.away]] as const) {
    for (const swatch of swatches) {
      const reference = parseColour(swatch.hex);
      if (!reference) continue;
      const gap = distance(lab, reference);
      if (gap < shortest) { shortest = gap; nearest = badge; }
    }
  }
  return nearest;
}

export function paletteShare(items: WardrobeItem[], palette: Palette) {
  const counts: Record<PaletteBadge, number> = { in: 0, neutral: 0, away: 0 };
  for (const item of items) counts[paletteBadge(item.colorHex, palette)] += 1;
  return { ...counts, total: items.length, percent: items.length ? Math.round((counts.in / items.length) * 100) : 0 };
}

const NEAR_FACE = ['top', 'tunic', 'dress', 'layer'];
/** Ids of tops, tunics, dresses and layers that are In my palette or Neutral. */
export function faceFriendlyIds(items: WardrobeItem[], palette: Palette) {
  return new Set(items.filter((item) => NEAR_FACE.includes(item.category) && paletteBadge(item.colorHex, palette) !== 'away').map((item) => item.id));
}

/** Missing-piece titles named with the palette's own colours. */
export function paletteGapNames(palette: Palette) {
  const best = (index: number) => palette.best[index]?.name ?? 'Colourful';
  const neutral = (index: number) => palette.neutrals[index]?.name ?? 'Neutral';
  return {
    shirt: `${neutral(0)} shirt`,
    trousers: `${neutral(3)} trousers`,
    jacket: `${best(2)} jacket`,
    shoes: `${neutral(1)} shoes`,
    scarf: `${best(6)} scarf`,
    cardigan: `${best(4)} cardigan`,
  };
}
