import type { AndroidSymbol, SFSymbol } from "expo-symbols";

export type AppTab = { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol; web: AndroidSymbol };

// One list for the phone's tab bar and Quick view's.
export const tabs: AppTab[] = [
  { name: "index", title: "Today", sf: { default: "sun.max", selected: "sun.max.fill" }, md: "wb_sunny", web: "wb_sunny" },
  { name: "wardrobe", title: "Wardrobe", sf: { default: "tshirt", selected: "tshirt.fill" }, md: "checkroom", web: "checkroom" },
  { name: "capsules", title: "Capsules", sf: { default: "square.stack", selected: "square.stack.fill" }, md: "layers", web: "layers" },
  { name: "looks", title: "Looks", sf: { default: "heart", selected: "heart.fill" }, md: "favorite", web: "favorite" },
  { name: "tools", title: "Tools", sf: { default: "wand.and.stars", selected: "wand.and.stars" }, md: "auto_awesome", web: "auto_awesome" },
];

export const accent = { light: "#5f6b3a", dark: "#b9c48a" } as const;
export const accentTint = { light: "#e4e8d3", dark: "#3a4027" } as const;
