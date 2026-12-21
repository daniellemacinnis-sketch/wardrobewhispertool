/** Rules for what the iPhone app may read from and save to an account. Pure, so they can be tested. */

export const PREFS_KEY = 'ww:prefs:v1';
export const PALETTE_VALUE_KEY = 'ww:colour-palette:v1';
export const ITEMS_KEY = 'ww:items:v1';

/** The wardrobe values the phone keeps. Anything else in an account belongs to website tools and is left alone. */
export const PHONE_CONTENT_KEYS = [
  ITEMS_KEY,
  'ww:saved:v1',
  'ww:worn:v1',
  'ww:capsules:v1',
  'ww:today:v1',
  'ww:favour-palette:v1',
] as const;

type Values = Record<string, unknown>;
type PhotoItem = Record<string, unknown> & { imageStoragePath?: unknown; imageUrl?: unknown; originalImageUrl?: unknown };

const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value);
const isWebAddress = (value: unknown) => typeof value === 'string' && /^https?:\/\//.test(value);

/**
 * A piece saved to an account keeps the path of its private photo, never a temporary link to it,
 * and never a photo that only exists on one phone.
 */
export function storedItem(item: unknown): unknown {
  if (!isRecord(item)) return item;
  const next: PhotoItem = { ...item };
  if (typeof next.imageStoragePath === 'string' && next.imageStoragePath) delete next.imageUrl;
  else if (!isWebAddress(next.imageUrl)) delete next.imageUrl;
  if (!isWebAddress(next.originalImageUrl) || next['originalStoragePath']) delete next.originalImageUrl;
  return next;
}

/** A private photo path must sit in the account's own folder. */
export function ownsPhotoPath(path: unknown, userId: string) {
  return typeof path === 'string' && path.startsWith(`${userId}/`) && !path.includes('..');
}

/** Lays the phone's changes over the saved wardrobe, key by key, so website-only tools keep their data. */
export function mergePhoneValues(current: Values, patch: Values, userId: string): Values {
  const next: Values = { ...current };
  for (const key of PHONE_CONTENT_KEYS) {
    if (!(key in patch)) continue;
    const value = patch[key];
    if (key !== ITEMS_KEY) { next[key] = value; continue; }
    if (!Array.isArray(value)) continue;
    next[key] = value.map((item) => {
      const stored = storedItem(item);
      if (!isRecord(stored)) return stored;
      // A path outside the account's folder is dropped rather than trusted.
      for (const pathKey of ['imageStoragePath', 'originalStoragePath']) {
        if (stored[pathKey] !== undefined && !ownsPhotoPath(stored[pathKey], userId)) delete stored[pathKey];
      }
      return stored;
    });
  }
  return next;
}

/** The private photo paths of the pieces, for making temporary links. */
export function photoPaths(contents: Values, userId: string): string[] {
  const items = contents[ITEMS_KEY];
  if (!Array.isArray(items)) return [];
  return [...new Set(items.flatMap((item) => (isRecord(item) && ownsPhotoPath(item['imageStoragePath'], userId) ? [item['imageStoragePath'] as string] : [])))];
}

/** Gives each piece the temporary link to its photo. */
export function withPhotoLinks(contents: Values, links: Map<string, string>): Values {
  const items = contents[ITEMS_KEY];
  if (!Array.isArray(items)) return contents;
  return {
    ...contents,
    [ITEMS_KEY]: items.map((item) => {
      if (!isRecord(item) || typeof item['imageStoragePath'] !== 'string') return item;
      const link = links.get(item['imageStoragePath']);
      return link ? { ...item, imageUrl: link } : item;
    }),
  };
}
