import type { WardrobeItem } from './types';
export function publicPiece(item: WardrobeItem): WardrobeItem {
  return { id:item.id, name:item.name, category:item.category, color:item.color, colorHex:item.colorHex, pattern:item.pattern, season:item.season, warmth:item.warmth, formality:item.formality, createdAt:0,
    ...(item.imageUrl && !item.imageStoragePath ? {imageUrl:item.imageUrl} : {}) };
}