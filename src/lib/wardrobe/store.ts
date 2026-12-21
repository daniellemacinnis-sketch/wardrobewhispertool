import { useCallback, useEffect, useState } from "react";
import type {
  OutfitHistoryEntry,
  Preferences,
  WardrobeItem,
} from "./types";
import { SEED_ITEMS } from "./seed";
import { accountRead, accountWrite, useAccountState } from "./account-store";
import { canEditItem } from "./starter";

const KEYS = {
  items: "ww:items:v1",
  saved: "ww:saved:v1",
  worn: "ww:worn:v1",
  prefs: "ww:prefs:v1",
  plans: "ww:plans:v1",
  capsules: "ww:capsules:v1",
  today: "ww:today:v1",
  seeded: "ww:seeded:v3",
  firstOutfit: "ww:first-outfit-generated:v1",
} as const;


function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  return accountRead(key, fallback);
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  accountWrite(key, value);
}

const DEFAULT_PREFS: Preferences = {
  preferredColors: ["charcoal", "olive", "dusty rose"],
  dislikedCombos: "",
  comfortPriority: "medium",
  defaultWeather: "Mild",
};

/** Cross-tab / cross-hook sync */
const listeners = new Set<() => void>();
function emit() {
  listeners.forEach((l) => l());
}
function useSubscription() {
  const account = useAccountState();
  const [, tick] = useState(0);
  useEffect(() => {
    const l = () => tick((n) => n + 1);
    listeners.add(l);
    const storageL = () => l();
    window.addEventListener("storage", storageL);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", storageL);
    };
  }, []);
  return account.ready;
}

function ensureSeed() {
  if (typeof window === "undefined") return;
  if (window.localStorage.getItem(KEYS.items) !== null) {
    window.localStorage.setItem(KEYS.seeded, "1");
    return;
  }
  write(KEYS.items, SEED_ITEMS);
  window.localStorage.setItem(KEYS.seeded, "1");
}

export function canEditWardrobe(userId: string | null) {
  return userId !== null;
}

export function recordFirstOutfit() {
  if (typeof window === "undefined") return;
  write(KEYS.firstOutfit, true);
  emit();
}

export function useWardrobe() {
  useSubscription();
  const account = useAccountState();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!account.ready) return;
    if (!account.userId) ensureSeed();
    setReady(true);
  }, [account.ready, account.userId]);

  const items = ready && account.ready ? read<WardrobeItem[]>(KEYS.items, account.userId ? [] : SEED_ITEMS) : [];

  const addItem = useCallback((item: WardrobeItem) => {
    if (!canEditWardrobe(account.userId)) return;
    const list = read<WardrobeItem[]>(KEYS.items, []);
    write(KEYS.items, [item, ...list]);
    emit();
  }, [account.userId]);

  /** Adds several pieces at once. Guests may add starter pieces only. */
  const addItems = useCallback((added: WardrobeItem[]) => {
    if (!added.length) return;
    if (!canEditWardrobe(account.userId) && !added.every((item) => item.starter)) return;
    const list = read<WardrobeItem[]>(KEYS.items, []);
    write(KEYS.items, [...added, ...list]);
    emit();
  }, [account.userId]);

  const updateItem = useCallback((id: string, patch: Partial<WardrobeItem>) => {
    if (!canEditItem(account.userId, { id })) return;
    const list = read<WardrobeItem[]>(KEYS.items, []);
    write(
      KEYS.items,
      list.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    );
    emit();
  }, [account.userId]);

  const removeItem = useCallback((id: string) => {
    if (!canEditItem(account.userId, { id })) return;
    const list = read<WardrobeItem[]>(KEYS.items, []);
    write(
      KEYS.items,
      list.filter((it) => it.id !== id),
    );
    emit();
  }, [account.userId]);

  const resetToSeed = useCallback(() => {
    if (!canEditWardrobe(account.userId)) return;
    write(KEYS.items, SEED_ITEMS);
    emit();
  }, [account.userId]);

  const toggleFavorite = useCallback((id: string) => {
    if (!canEditWardrobe(account.userId)) return;
    const list = read<WardrobeItem[]>(KEYS.items, []);
    write(
      KEYS.items,
      list.map((it) => (it.id === id ? { ...it, favorite: !it.favorite } : it)),
    );
    emit();
  }, [account.userId]);

  return { items, ready: ready && account.ready, readOnly: !canEditWardrobe(account.userId), userId: account.userId, addItem, addItems, updateItem, removeItem, resetToSeed, toggleFavorite };
}

export function useHistory() {
  const accountReady = useSubscription();
  const [mounted, setReady] = useState(false);
  const ready = mounted && accountReady;
  useEffect(() => setReady(true), []);
  const saved = ready ? read<OutfitHistoryEntry[]>(KEYS.saved, []) : [];
  const worn = ready ? read<OutfitHistoryEntry[]>(KEYS.worn, []) : [];

  const save = useCallback((entry: OutfitHistoryEntry) => {
    const list = read<OutfitHistoryEntry[]>(KEYS.saved, []);
    if (list.some((e) => e.outfit.id === entry.outfit.id)) return;
    write(KEYS.saved, [{ ...entry, savedAt: Date.now() }, ...list]);
    emit();
  }, []);

  const unsave = useCallback((id: string) => {
    const list = read<OutfitHistoryEntry[]>(KEYS.saved, []);
    write(KEYS.saved, list.filter((e) => e.outfit.id !== id));
    emit();
  }, []);

  const markWorn = useCallback((entry: OutfitHistoryEntry) => {
    const list = read<OutfitHistoryEntry[]>(KEYS.worn, []);
    write(KEYS.worn, [{ ...entry, wornAt: Date.now() }, ...list].slice(0, 100));
    emit();
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    const list = read<OutfitHistoryEntry[]>(KEYS.saved, []);
    write(
      KEYS.saved,
      list.map((e) => (e.outfit.id === id ? { ...e, favorite: !e.favorite } : e)),
    );
    emit();
  }, []);

  return { saved, worn, ready, save, unsave, markWorn, toggleFavorite };
}

export function usePreferences() {
  const accountReady = useSubscription();
  const [mounted, setReady] = useState(false);
  const ready = mounted && accountReady;
  useEffect(() => setReady(true), []);
  const prefs = ready ? { ...DEFAULT_PREFS, ...read<Partial<Preferences>>(KEYS.prefs, {}) } : DEFAULT_PREFS;

  const update = useCallback((patch: Partial<Preferences>) => {
    const cur = read<Preferences>(KEYS.prefs, DEFAULT_PREFS);
    write(KEYS.prefs, { ...cur, ...patch });
    emit();
  }, []);

  return { prefs, ready, update };
}

export type WeekPlans = Record<string, OutfitHistoryEntry["outfit"]>;

export function useWeekPlan() {
  const accountReady = useSubscription();
  const [mounted, setReady] = useState(false);
  const ready = mounted && accountReady;
  useEffect(() => setReady(true), []);
  const plans = ready ? read<WeekPlans>(KEYS.plans, {}) : {};

  const setPlan = useCallback((iso: string, outfit: OutfitHistoryEntry["outfit"]) => {
    const cur = read<WeekPlans>(KEYS.plans, {});
    write(KEYS.plans, { ...cur, [iso]: outfit });
    emit();
  }, []);

  const clearPlan = useCallback((iso: string) => {
    const cur = read<WeekPlans>(KEYS.plans, {});
    const { [iso]: _drop, ...rest } = cur;
    void _drop;
    write(KEYS.plans, rest);
    emit();
  }, []);

  const swapPlans = useCallback((a: string, b: string) => {
    if (a === b) return;
    const cur = read<WeekPlans>(KEYS.plans, {});
    const next: WeekPlans = { ...cur };
    const va = cur[a];
    const vb = cur[b];
    if (vb) next[a] = vb; else delete next[a];
    if (va) next[b] = va; else delete next[b];
    write(KEYS.plans, next);
    emit();
  }, []);

  return { plans, ready, setPlan, clearPlan, swapPlans };
}

export interface Capsule {
  id: string;
  name: string;
  description?: string;
  itemIds: string[];
  createdAt: number;
}

const rid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `c-${Math.random().toString(36).slice(2)}-${Date.now()}`;

export function useCapsules() {
  const accountReady = useSubscription();
  const [mounted, setReady] = useState(false);
  const ready = mounted && accountReady;
  useEffect(() => setReady(true), []);
  const capsules = ready ? read<Capsule[]>(KEYS.capsules, []) : [];

  const createCapsule = useCallback(
    (input: { name: string; description?: string; itemIds: string[] }) => {
      const list = read<Capsule[]>(KEYS.capsules, []);
      const capsule: Capsule = {
        id: rid(),
        name: input.name.trim() || "Untitled capsule",
        description: input.description?.trim() || undefined,
        itemIds: input.itemIds,
        createdAt: Date.now(),
      };
      write(KEYS.capsules, [capsule, ...list]);
      emit();
      return capsule;
    },
    [],
  );

  const updateCapsule = useCallback((id: string, patch: Partial<Omit<Capsule, "id" | "createdAt">>) => {
    const list = read<Capsule[]>(KEYS.capsules, []);
    write(
      KEYS.capsules,
      list.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
    emit();
  }, []);

  const removeCapsule = useCallback((id: string) => {
    const list = read<Capsule[]>(KEYS.capsules, []);
    write(KEYS.capsules, list.filter((c) => c.id !== id));
    emit();
  }, []);

  return { capsules, ready, createCapsule, updateCapsule, removeCapsule };
}

import type { Mood, Occasion, Weather } from "./types";

export interface TodaySelections {
  occasion: Occasion;
  weather: Weather;
  mood: Mood;
}

const DEFAULT_TODAY: TodaySelections = {
  occasion: "Work",
  weather: "Mild",
  mood: "Polished",
};

export function useTodaySelections() {
  const accountReady = useSubscription();
  const [mounted, setReady] = useState(false);
  const ready = mounted && accountReady;
  useEffect(() => setReady(true), []);
  const selections = ready ? read<TodaySelections>(KEYS.today, DEFAULT_TODAY) : DEFAULT_TODAY;

  const update = useCallback((patch: Partial<TodaySelections>) => {
    const cur = read<TodaySelections>(KEYS.today, DEFAULT_TODAY);
    write(KEYS.today, { ...cur, ...patch });
    emit();
  }, []);

  return { selections, ready, update };
}



export function getRecentWornSignatures(days = 7): Set<string> {
  if (typeof window === "undefined") return new Set();
  const worn = read<OutfitHistoryEntry[]>(KEYS.worn, []);
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return new Set(
    worn
      .filter((e) => (e.wornAt ?? 0) > cutoff)
      .map((e) => [...e.outfit.itemIds].sort().join("|")),
  );
}
