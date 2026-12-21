import { paletteBadge, paletteGapNames, type Palette } from "./colour-palette";
import type { Category, WardrobeItem } from "./types";

export const CATEGORY_LABELS: Record<Category, string> = {
  top: "Tops",
  tunic: "Tunics",
  bottom: "Bottoms",
  dress: "Dresses",
  layer: "Layers",
  accessory: "Accessories",
  footwear: "Shoes",
};
export const CATEGORIES = Object.keys(CATEGORY_LABELS) as Category[];

/** Same rules as the website's Missing pieces list. */
export function findGaps(items: WardrobeItem[], palette?: Palette | null) {
  const names = palette
    ? paletteGapNames(palette)
    : { shirt: "White shirt", trousers: "Everyday trousers", jacket: "Versatile jacket", shoes: "Everyday shoes", scarf: "Scarf or jewellery", cardigan: "" };
  const gaps: string[] = [];
  if (!items.some((i) => ["top", "tunic"].includes(i.category) && /white|ivory|cream/i.test(i.color))) gaps.push(names.shirt);
  if (!items.some((i) => i.category === "bottom")) gaps.push(names.trousers);
  if (!items.some((i) => i.category === "layer")) gaps.push(names.jacket);
  if (!items.some((i) => i.category === "footwear")) gaps.push(names.shoes);
  if (!items.some((i) => i.category === "accessory")) gaps.push(names.scarf);
  if (palette && !items.some((i) => ["top", "tunic", "dress", "layer"].includes(i.category) && paletteBadge(i.colorHex, palette) === "in")) gaps.push(names.cardigan);
  return gaps.filter(Boolean);
}
