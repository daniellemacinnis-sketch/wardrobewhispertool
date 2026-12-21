import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useSyncExternalStore } from "react";

import { PALETTE_KEY, FAVOUR_PALETTE_KEY, paletteFor, type SavedPalette } from "./wardrobe/colour-palette";
import { SEED_ITEMS, isSampleItem } from "./wardrobe/seed";
import type { Mood, Occasion, Outfit, OutfitHistoryEntry, Preferences, WardrobeItem, Weather } from "./wardrobe/types";

// The same keys the website keeps, so one wardrobe can be shared by both.
export const KEYS = {
  items: "ww:items:v1",
  saved: "ww:saved:v1",
  worn: "ww:worn:v1",
  prefs: "ww:prefs:v1",
  capsules: "ww:capsules:v1",
  today: "ww:today:v1",
  palette: PALETTE_KEY,
  favourPalette: FAVOUR_PALETTE_KEY,
} as const;

let values: Record<string, unknown> = {};
let ready = false;
let version = 0;
const listeners = new Set<() => void>();
const emit = () => {
  version++;
  listeners.forEach((listener) => listener());
};
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

let loading: Promise<void> | undefined;
/** Reads everything saved on this phone once; screens draw their defaults until it answers. */
export function hydrateStore() {
  loading ??= (async () => {
    try {
      const pairs = await AsyncStorage.multiGet(Object.values(KEYS));
      for (const [key, raw] of pairs) {
        if (raw == null) continue;
        try {
          values[key] = JSON.parse(raw);
        } catch {
          // An unreadable value is treated as not saved.
        }
      }
    } finally {
      ready = true;
      emit();
    }
  })();
  return loading;
}

function read<T>(key: string, fallback: T): T {
  return (values[key] as T | undefined) ?? fallback;
}
function write<T>(key: string, value: T) {
  values = { ...values, [key]: value };
  emit();
  void AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

function useVersion() {
  useSyncExternalStore(subscribe, () => version, () => version);
  return ready;
}

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export function useWardrobe() {
  const isReady = useVersion();
  const items = read<WardrobeItem[]>(KEYS.items, SEED_ITEMS);
  const setItems = (next: WardrobeItem[]) => write(KEYS.items, next);
  const current = () => read<WardrobeItem[]>(KEYS.items, SEED_ITEMS);
  return {
    items,
    ready: isReady,
    hasSample: items.some((item) => isSampleItem(item.id)),
    addItems: (added: WardrobeItem[]) => added.length && setItems([...added, ...current()]),
    updateItem: (id: string, patch: Partial<WardrobeItem>) => setItems(current().map((item) => (item.id === id ? { ...item, ...patch } : item))),
    removeItem: (id: string) => setItems(current().filter((item) => item.id !== id)),
    restoreItems: (list: WardrobeItem[]) => setItems(list),
    clearSample: () => setItems(current().filter((item) => !isSampleItem(item.id))),
    toggleFavorite: (id: string) => setItems(current().map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item))),
  };
}

export function useHistory() {
  useVersion();
  const saved = read<OutfitHistoryEntry[]>(KEYS.saved, []);
  const worn = read<OutfitHistoryEntry[]>(KEYS.worn, []);
  return {
    saved,
    worn,
    save: (outfit: Outfit) => {
      const list = read<OutfitHistoryEntry[]>(KEYS.saved, []);
      if (list.some((entry) => entry.outfit.id === outfit.id)) return;
      write(KEYS.saved, [{ outfit, savedAt: Date.now() }, ...list]);
    },
    unsave: (id: string) => write(KEYS.saved, read<OutfitHistoryEntry[]>(KEYS.saved, []).filter((entry) => entry.outfit.id !== id)),
    restoreSaved: (list: OutfitHistoryEntry[]) => write(KEYS.saved, list),
    markWorn: (outfit: Outfit) => write(KEYS.worn, [{ outfit, wornAt: Date.now() }, ...read<OutfitHistoryEntry[]>(KEYS.worn, [])].slice(0, 100)),
    unmarkWorn: (id: string) => write(KEYS.worn, read<OutfitHistoryEntry[]>(KEYS.worn, []).filter((entry) => entry.outfit.id !== id)),
  };
}

/** Outfits worn in the last week, so Today does not suggest them again. Same signature as the website. */
export function recentWornSignatures(worn: OutfitHistoryEntry[], days = 7) {
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return new Set(worn.filter((entry) => (entry.wornAt ?? 0) > cutoff).map((entry) => [...entry.outfit.itemIds].sort().join("|")));
}

export const DEFAULT_PREFS: Preferences = { preferredColors: [], dislikedCombos: "", comfortPriority: "medium", defaultWeather: "Mild" };
export function usePreferences() {
  useVersion();
  const prefs = { ...DEFAULT_PREFS, ...read<Partial<Preferences>>(KEYS.prefs, {}) };
  return { prefs, update: (patch: Partial<Preferences>) => write(KEYS.prefs, { ...prefs, ...patch }) };
}

export interface Capsule {
  id: string;
  name: string;
  description?: string;
  itemIds: string[];
  createdAt: number;
}
export function useCapsules() {
  useVersion();
  const capsules = read<Capsule[]>(KEYS.capsules, []);
  return {
    capsules,
    createCapsule: (input: { name: string; description?: string; itemIds: string[] }) => {
      const capsule: Capsule = { id: newId("c"), name: input.name.trim() || "Untitled capsule", description: input.description?.trim() || undefined, itemIds: input.itemIds, createdAt: Date.now() };
      write(KEYS.capsules, [capsule, ...read<Capsule[]>(KEYS.capsules, [])]);
      return capsule;
    },
    removeCapsule: (id: string) => write(KEYS.capsules, read<Capsule[]>(KEYS.capsules, []).filter((capsule) => capsule.id !== id)),
    restoreCapsules: (list: Capsule[]) => write(KEYS.capsules, list),
  };
}

export interface TodaySelections {
  occasion: Occasion;
  weather: Weather;
  mood: Mood;
}
const DEFAULT_TODAY: TodaySelections = { occasion: "Work", weather: "Mild", mood: "Polished" };
export function useTodaySelections() {
  useVersion();
  const selections = read<TodaySelections>(KEYS.today, DEFAULT_TODAY);
  return { selections, update: (patch: Partial<TodaySelections>) => write(KEYS.today, { ...selections, ...patch }) };
}

export function useSavedPalette() {
  useVersion();
  const saved = read<SavedPalette | null>(KEYS.palette, null);
  const favour = read<boolean>(KEYS.favourPalette, false);
  return {
    saved,
    palette: paletteFor(saved),
    favour,
    setFavour: (value: boolean) => write(KEYS.favourPalette, value),
    savePalette: (value: SavedPalette | null) => write(KEYS.palette, value),
  };
}

/** Removes everything this app saved on the phone. */
export async function eraseStore() {
  values = {};
  emit();
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
