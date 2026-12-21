import type { Category, Formality, Season, WardrobeItem, Warmth } from './types';
import { COMPLIMENT_SWATCHES } from './colour-palette';

export type StarterGroup = 'Tops' | 'Bottoms' | 'Dresses' | 'Layers' | 'Shoes';
export type StarterColour = { name: string; hex: string };
export type StarterCut = {
  id: string;
  /** Shown on the tile, for example "Crew-neck t-shirt". */
  label: string;
  /** Used after the colour in the piece name, for example "crew-neck t-shirt". */
  noun: string;
  type: string;
  group: StarterGroup;
  category: Category;
  warmth: Warmth;
  formality: Formality;
  season: Season;
  denim?: true;
};

export const STARTER_GROUPS: StarterGroup[] = ['Tops', 'Bottoms', 'Dresses', 'Layers', 'Shoes'];
export const STARTER_ONBOARDING_KEY = 'ww:starter-onboarding:v1';
export const STARTER_PROMPTED_KEY = 'ww:starter-photo-prompt:v1';

const cut = (group: StarterGroup, category: Category, id: string, label: string, type: string, warmth: Warmth, formality: Formality, season: Season = 'all', extra: { noun?: string; denim?: true } = {}): StarterCut =>
  ({ id, label, noun: extra.noun ?? label.toLowerCase(), type, group, category, warmth, formality, season, ...(extra.denim ? { denim: true as const } : {}) });

export const STARTER_CUTS: StarterCut[] = [
  cut('Tops', 'top', 'crew-tee', 'Crew-neck t-shirt', 't-shirt', 'light', 'casual'),
  cut('Tops', 'top', 'v-tee', 'V-neck t-shirt', 't-shirt', 'light', 'casual'),
  cut('Tops', 'top', 'button-shirt', 'Button-up shirt', 'shirt', 'light', 'polished'),
  cut('Tops', 'top', 'shell-top', 'Sleeveless shell top', 'top', 'light', 'smart-casual', 'warm'),
  cut('Tops', 'top', 'crew-jumper', 'Crew-neck jumper', 'jumper', 'warm', 'smart-casual', 'cold'),
  cut('Tops', 'layer', 'cardigan', 'Cardigan', 'cardigan', 'medium', 'smart-casual'),
  cut('Bottoms', 'bottom', 'straight-jeans', 'Straight-leg jeans', 'jeans', 'medium', 'casual', 'all', { denim: true }),
  cut('Bottoms', 'bottom', 'bootcut-jeans', 'Bootcut jeans', 'jeans', 'medium', 'casual', 'all', { denim: true }),
  cut('Bottoms', 'bottom', 'wide-trousers', 'Wide-leg trousers', 'trousers', 'medium', 'smart-casual'),
  cut('Bottoms', 'bottom', 'tailored-trousers', 'Tailored trousers', 'trousers', 'medium', 'polished'),
  cut('Bottoms', 'bottom', 'a-line-skirt', 'A-line skirt', 'skirt', 'light', 'smart-casual'),
  cut('Bottoms', 'bottom', 'pencil-skirt', 'Pencil skirt', 'skirt', 'medium', 'polished'),
  cut('Dresses', 'dress', 'shift-dress', 'Shift dress', 'dress', 'medium', 'polished'),
  cut('Dresses', 'dress', 'wrap-dress', 'Wrap dress', 'dress', 'medium', 'smart-casual'),
  cut('Dresses', 'dress', 'shirt-dress', 'Shirt dress', 'dress', 'light', 'smart-casual'),
  cut('Dresses', 'dress', 'slip-dress', 'Slip dress', 'dress', 'light', 'polished', 'warm'),
  cut('Dresses', 'dress', 'fit-flare-dress', 'Fit-and-flare dress', 'dress', 'medium', 'smart-casual'),
  cut('Dresses', 'dress', 'maxi-dress', 'Maxi dress', 'dress', 'light', 'casual', 'warm'),
  cut('Layers', 'layer', 'blazer', 'Blazer', 'blazer', 'medium', 'polished'),
  cut('Layers', 'layer', 'trench-coat', 'Trench coat', 'coat', 'medium', 'polished', 'mild'),
  cut('Layers', 'layer', 'denim-jacket', 'Denim jacket', 'jacket', 'medium', 'casual', 'mild'),
  cut('Layers', 'layer', 'wool-coat', 'Wool coat', 'coat', 'warm', 'polished', 'cold'),
  cut('Shoes', 'footwear', 'sneakers', 'White sneakers', 'sneakers', 'medium', 'casual', 'all', { noun: 'sneakers' }),
  cut('Shoes', 'footwear', 'ballet-flats', 'Ballet flats', 'flats', 'light', 'smart-casual'),
  cut('Shoes', 'footwear', 'ankle-boots', 'Ankle boots', 'boots', 'warm', 'smart-casual', 'cold'),
  cut('Shoes', 'footwear', 'block-pumps', 'Block-heel pumps', 'pumps', 'medium', 'polished'),
  cut('Shoes', 'footwear', 'loafers', 'Loafers', 'loafers', 'medium', 'smart-casual'),
];

export const POPULAR_CUT_IDS = ['crew-tee', 'button-shirt', 'crew-jumper', 'cardigan', 'straight-jeans', 'tailored-trousers', 'wrap-dress', 'shift-dress', 'blazer', 'trench-coat', 'sneakers', 'ankle-boots'] as const;

const byId = new Map(STARTER_CUTS.map((entry) => [entry.id, entry]));
export const starterCut = (id: string | undefined) => (id ? byId.get(id) : undefined);
export const popularCuts = () => POPULAR_CUT_IDS.flatMap((id) => { const found = byId.get(id); return found ? [found] : []; });

const BLACK: StarterColour = { name: 'Black', hex: '#141414' };
const WHITE: StarterColour = { name: 'White', hex: '#fbfaf6' };
export const STANDARD_COLOURS: StarterColour[] = [BLACK, WHITE, { name: 'Navy', hex: '#1f2b40' }, { name: 'Grey', hex: '#8b8f94' }, { name: 'Camel', hex: '#c19a6b' }];
export const DENIM_COLOURS: StarterColour[] = [{ name: 'Light denim', hex: '#a9c0d8' }, { name: 'Mid denim', hex: '#5f83ab' }, { name: 'Dark denim', hex: '#2b3d5c' }, BLACK, WHITE];
/** "Other colour" reuses the named colours the app already knows from the Colour palette tool. */
export const OTHER_COLOURS: StarterColour[] = COMPLIMENT_SWATCHES.map(({ name, hex }) => ({ name, hex }));

export function coloursFor(entry: StarterCut) { return entry.denim ? DENIM_COLOURS : STANDARD_COLOURS; }
export function otherColoursFor(entry: StarterCut) { return entry.denim ? [] : OTHER_COLOURS; }

export function starterName(entry: StarterCut, colourName: string) {
  const text = `${colourName.trim()} ${entry.noun}`.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const starterKey = (cutId: string, colourName: string) => `${cutId}|${colourName.trim().toLowerCase()}`;

/** Cut and colour pairs already in the wardrobe as starter pieces. */
export function ownedStarterKeys(items: readonly WardrobeItem[]) {
  return new Set(items.flatMap((item) => (item.starter && item.cut ? [starterKey(item.cut, item.color)] : [])));
}

export type StarterSelection = Record<string, StarterColour[]>;
export const selectionCount = (selection: StarterSelection) => Object.values(selection).reduce((total, colours) => total + colours.length, 0);

export function toggleColour(selection: StarterSelection, cutId: string, colour: StarterColour): StarterSelection {
  const current = selection[cutId] ?? [];
  const has = current.some((entry) => entry.name === colour.name);
  const next = has ? current.filter((entry) => entry.name !== colour.name) : [...current, colour];
  const { [cutId]: _old, ...rest } = selection;
  void _old;
  return next.length ? { ...rest, [cutId]: next } : rest;
}

export function makeStarterItem(entry: StarterCut, colour: StarterColour, now: number): WardrobeItem {
  return {
    id: `starter-${entry.id}-${colour.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${now.toString(36)}`,
    name: starterName(entry, colour.name),
    category: entry.category,
    color: colour.name.toLowerCase(),
    colorHex: colour.hex,
    pattern: 'solid',
    season: entry.season,
    warmth: entry.warmth,
    formality: entry.formality,
    starter: true,
    cut: entry.id,
    garmentType: entry.type,
    createdAt: now,
  };
}

/** One wardrobe piece per chosen cut and colour, skipping any the wardrobe already holds. */
export function makeStarterItems(selection: StarterSelection, existing: readonly WardrobeItem[], now: number): WardrobeItem[] {
  const owned = ownedStarterKeys(existing);
  const out: WardrobeItem[] = [];
  for (const entry of STARTER_CUTS) {
    for (const colour of selection[entry.id] ?? []) {
      const key = starterKey(entry.id, colour.name);
      if (owned.has(key)) continue;
      owned.add(key);
      out.push(makeStarterItem(entry, colour, now + out.length));
    }
  }
  return out;
}

/** Signed-in people edit everything they own; guests edit only pieces they added, never the sample pieces. */
export function canEditItem(userId: string | null, item: Pick<WardrobeItem, 'id'>) {
  return userId !== null || !item.id.startsWith('seed-');
}

/** A starter piece stops being one as soon as it has the owner's photo. */
export function staysStarter(wasStarter: boolean | undefined, imageUrl: string | undefined) {
  return Boolean(wasStarter) && !imageUrl;
}

/** The starter piece in this outfit to ask about, if one has not been asked about before. */
export function nextStarterPrompt(itemIds: readonly string[], itemsById: Record<string, WardrobeItem | undefined>, prompted: readonly string[]) {
  for (const id of itemIds) {
    const item = itemsById[id];
    if (item?.starter && !item.imageUrl && !prompted.includes(id)) return item;
  }
  return null;
}
