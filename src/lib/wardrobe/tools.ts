import { useEffect, useState } from 'react';
import { accountRead, accountWrite, useAccountState } from './account-store';
import type { WardrobeItem } from './types';
import { PALETTE_KEY, paletteBadge, paletteFor, paletteGapNames, type Palette, type SavedPalette } from './colour-palette';

/** The signed-in person's saved colour palette; always null for signed-out visitors. */
export function useSavedPalette() {
  const account = useAccountState();
  const [saved, setSaved] = useToolState<SavedPalette | null>(PALETTE_KEY, null);
  const mine = account.userId ? saved : null;
  return { saved: mine, palette: paletteFor(mine), save: setSaved, signedIn: Boolean(account.userId), ready: account.ready };
}

export function useToolState<T>(key: string, fallback: T) {
  const account = useAccountState();
  const [value, setValue] = useState(fallback);
  useEffect(() => { if (account.ready) setValue(accountRead(key, fallback)); }, [account, key]);
  const update = (next: T) => { accountWrite(key, next); setValue(next); };
  return [value, update] as const;
}
export const STYLES = [
  { name: 'Casual', icon: 'Shirt', influences: 'Relaxed denim, cotton tees, comfortable sneakers', pieces: ['Cotton tee', 'Straight-leg jeans', 'Everyday sneakers'] },
  { name: 'Boho', icon: 'Flower2', influences: 'Free People, flowing shapes, artisan prints', pieces: ['Printed tunic', 'Soft scarf', 'Suede ankle boots'] },
  { name: 'Smart', icon: 'BriefcaseBusiness', influences: 'Modern workwear, clean separates, soft tailoring', pieces: ['White shirt', 'Tailored trousers', 'Leather loafers'] },
  { name: 'Minimalist', icon: 'Minus', influences: 'COS, Jil Sander, pared-back silhouettes', pieces: ['Plain knit', 'Wide-leg trousers', 'Simple earrings'] },
  { name: 'Romantic', icon: 'Heart', influences: 'Soft florals, gentle draping, delicate jewellery', pieces: ['Floral blouse', 'Midi skirt', 'Pearl earrings'] },
  { name: 'Casual-chic', icon: 'Coffee', influences: 'French everyday dressing, elevated basics', pieces: ['Striped tee', 'Relaxed blazer', 'Ballet flats'] },
  { name: 'Glamoratti', icon: 'Gem', influences: 'Evening glamour, satin, statement accessories', pieces: ['Satin jacket', 'Statement earrings', 'Evening heels'] },
  { name: 'Tailored', icon: 'Scissors', influences: 'Sharp suiting, structured jackets, precise proportions', pieces: ['Structured blazer', 'Pleated trousers', 'Leather belt'] },
  { name: 'Colour-block', icon: 'Palette', influences: 'Bold colour pairings, graphic shapes, clean lines', pieces: ['Bright knit', 'Colourful trousers', 'Graphic scarf'] },
  { name: 'Classic', icon: 'Watch', influences: 'Timeless trench coats, crisp shirts, enduring basics', pieces: ['Trench coat', 'White shirt', 'Classic loafers'] },
] as const;
export const COUNTRIES = ['Australia', 'United Kingdom', 'United States', 'Canada', 'New Zealand'] as const;
export type Country = typeof COUNTRIES[number];
export const RETAILERS: Record<Country, { name: string; url: string }[]> = {
  Australia: [{ name: 'THE ICONIC', url: 'https://www.theiconic.com.au/' }, { name: 'Country Road', url: 'https://www.countryroad.com.au/' }, { name: 'UNIQLO Australia', url: 'https://www.uniqlo.com/au/en/' }],
  'United Kingdom': [{ name: 'Marks & Spencer', url: 'https://www.marksandspencer.com/' }, { name: 'John Lewis', url: 'https://www.johnlewis.com/' }],
  'United States': [{ name: 'Nordstrom', url: 'https://www.nordstrom.com/' }, { name: 'Madewell', url: 'https://www.madewell.com/' }],
  Canada: [{ name: 'Simons', url: 'https://www.simons.ca/' }, { name: 'Aritzia', url: 'https://www.aritzia.com/en/' }],
  'New Zealand': [{ name: 'Farmers', url: 'https://www.farmers.co.nz/' }, { name: 'Country Road NZ', url: 'https://www.countryroad.co.nz/' }],
};
export function findGaps(items: WardrobeItem[], palette?: Palette | null) {
  const names = palette ? paletteGapNames(palette) : { shirt: 'White shirt', trousers: 'Everyday trousers', jacket: 'Versatile jacket', shoes: 'Everyday shoes', scarf: 'Scarf or jewellery', cardigan: '' };
  const gaps: string[] = [];
  if (!items.some(i => ['top','tunic'].includes(i.category) && /white|ivory|cream/i.test(i.color))) gaps.push(names.shirt);
  if (!items.some(i => i.category === 'bottom')) gaps.push(names.trousers);
  if (!items.some(i => i.category === 'layer')) gaps.push(names.jacket);
  if (!items.some(i => i.category === 'footwear')) gaps.push(names.shoes);
  if (!items.some(i => i.category === 'accessory')) gaps.push(names.scarf);
  if (palette && !items.some(i => ['top','tunic','dress','layer'].includes(i.category) && paletteBadge(i.colorHex, palette) === 'in')) gaps.push(names.cardigan);
  return gaps;
}
export function socialUrl(raw: string, provider: 'pinterest' | 'instagram') {
  const url = new URL(raw);
  const domains = provider === 'pinterest' ? ['pinterest.com','pinterest.com.au','pinterest.co.uk','pin.it'] : ['instagram.com'];
  if (url.protocol !== 'https:' || !domains.some(domain => url.hostname === domain || url.hostname === `www.${domain}`)) throw new Error(`Enter a valid ${provider === 'pinterest' ? 'Pinterest' : 'Instagram'} link.`);
  return url.href;
}
export type Inspiration = { id: string; title: string; url: string; notes: string; board: string; imageUrl?: string; imageStoragePath?: string };
export type Wish = { id: string; name: string; style: string; owned: boolean };
export type PrintCard = { id: string; title: string; itemIds: string[]; rationale: string };
export const A5 = { width: 148, height: 210 } as const;
export function shoppingPieces(manual: string[], suggested: string[], wishes: Wish[], dismissed: string[], selected: string) {
  return [...new Set([...wishes.filter(w => !w.owned).map(w => w.name), ...manual, ...suggested, ...(selected ? [selected] : [])])].filter(name => name === selected || !dismissed.includes(name));
}
