import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useSyncExternalStore } from "react";

import { toast } from "@/components/ui/Toast";

import { ApiError, getAccount, saveAccount, startSession, uploadPhoto } from "./api.gen";
import { BackendUnavailableError } from "./lovable-api";
import { isDevicePhoto, photoPayload } from "./photos";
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

export type AccountState = {
  userId: string | null;
  email: string;
  /** guest: saved on this phone. loading and error: the account's wardrobe is not on screen yet. */
  status: "guest" | "loading" | "ready" | "error";
  saving: boolean;
  /** A plain sentence when the last save did not reach the account. */
  problem: string | null;
  displayName: string;
  emailConsent: boolean;
};
const GUEST: AccountState = { userId: null, email: "", status: "guest", saving: false, problem: null, displayName: "", emailConsent: false };

// What is saved on this phone, used while signed out.
let values: Record<string, unknown> = {};
// The signed-in account's wardrobe. Kept in memory only, so it never lingers on a shared phone.
let account: Record<string, unknown> = {};
let state: AccountState = GUEST;
let generation = 0;
const dirty = new Set<string>();
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let saving: Promise<void> | undefined;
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
const setState = (patch: Partial<AccountState>) => {
  state = { ...state, ...patch };
  emit();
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
  return ((state.userId ? account : values)[key] as T | undefined) ?? fallback;
}
function write<T>(key: string, value: T) {
  if (state.userId) {
    // Nothing is written over an account whose wardrobe has not arrived.
    if (state.status !== "ready") return;
    account = { ...account, [key]: value };
    dirty.add(key);
    setState({ saving: true, problem: null });
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void flushAccount(), 600);
    return;
  }
  values = { ...values, [key]: value };
  emit();
  void AsyncStorage.setItem(key, JSON.stringify(value)).catch(() => {});
}

const loadProblem = (error: unknown) =>
  error instanceof BackendUnavailableError ? "Accounts are not available in this preview." : "Your wardrobe could not be loaded. Check your connection.";

async function loadAccount(current: number) {
  try {
    const data = await getAccount();
    if (current !== generation) return;
    account = data.values;
    dirty.clear();
    setState({ status: "ready", problem: null, saving: false, displayName: data.displayName, emailConsent: data.emailConsent });
    void startSession().catch(() => {});
  } catch (error) {
    if (current !== generation) return;
    setState({ status: "error", problem: loadProblem(error) });
  }
}

/** Switches the app between the wardrobe on this phone and a signed-in account's wardrobe. */
export function setAccountUser(userId: string | null, email = "") {
  if (state.userId === userId) {
    if (userId && state.email !== email) setState({ email });
    return;
  }
  generation++;
  clearTimeout(saveTimer);
  account = {};
  dirty.clear();
  state = userId ? { ...GUEST, userId, email, status: "loading" } : GUEST;
  emit();
  if (userId) void loadAccount(generation);
}

/** Tries again after the account's wardrobe failed to load or save. */
export function retryAccount() {
  if (!state.userId) return;
  if (state.status === "error") {
    setState({ status: "loading", problem: null });
    void loadAccount(generation);
  } else if (dirty.size) {
    setState({ saving: true, problem: null });
    void flushAccount();
  }
}

/** Picks up changes made on the website, unless this phone has changes of its own still to save. */
export async function refreshAccount() {
  if (!state.userId) return;
  if (state.status === "error") return retryAccount();
  if (state.status !== "ready" || dirty.size || saving) return;
  const current = generation;
  try {
    const data = await getAccount();
    if (current !== generation || dirty.size || saving) return;
    account = data.values;
    setState({ displayName: data.displayName, emailConsent: data.emailConsent });
  } catch {
    // The wardrobe already on screen stays; the next return to the app tries again.
  }
}

/** Sends photos that only exist on this phone to the account's private photo folder. */
async function uploadDevicePhotos(current: number) {
  const items = (account[KEYS.items] as WardrobeItem[] | undefined) ?? [];
  for (const item of items) {
    if (item.imageStoragePath || !isDevicePhoto(item.imageUrl)) continue;
    const local = item.imageUrl;
    let patch: Partial<WardrobeItem>;
    try {
      const uploaded = await uploadPhoto(await photoPayload(local));
      patch = { imageStoragePath: uploaded.path, imageUrl: uploaded.url };
    } catch (error) {
      if (!(error instanceof ApiError) || (error.status !== 400 && error.status !== 413)) throw error;
      // A photo the account cannot take must not stop everything else from saving.
      patch = { imageUrl: undefined };
      toast.show({ message: `The photo of ${item.name} was too large to save` });
    }
    if (current !== generation) return;
    const list = (account[KEYS.items] as WardrobeItem[] | undefined) ?? [];
    account = { ...account, [KEYS.items]: list.map((entry) => (entry.id === item.id && entry.imageUrl === local ? { ...entry, ...patch } : entry)) };
    emit();
  }
}

/** Saves this phone's changes to the account. Resolves once nothing is waiting, or a save failed. */
export function flushAccount(): Promise<void> {
  clearTimeout(saveTimer);
  if (saving) return saving.then(() => (dirty.size && !state.problem ? flushAccount() : undefined));
  if (!state.userId || state.status !== "ready" || !dirty.size) return Promise.resolve();
  const current = generation;
  saving = (async () => {
    try {
      while (dirty.size && current === generation) {
        const keys = [...dirty];
        dirty.clear();
        try {
          if (keys.includes(KEYS.items)) await uploadDevicePhotos(current);
          if (current !== generation) return;
          await saveAccount({ values: Object.fromEntries(keys.map((key) => [key, account[key] ?? null])) });
        } catch (error) {
          if (current === generation) keys.forEach((key) => dirty.add(key));
          throw error;
        }
      }
      if (current === generation) setState({ saving: false, problem: null });
    } catch {
      if (current !== generation) return;
      setState({ saving: false, problem: "Your latest changes could not be saved to your account." });
      toast.show({ message: "Changes could not be saved", action: { label: "Retry", onPress: retryAccount } });
    } finally {
      saving = undefined;
    }
  })();
  return saving;
}

export function useAccount() {
  useSyncExternalStore(subscribe, () => version, () => version);
  return state;
}

/** Changes the email tips choice on the account, the same setting the website has. */
export async function setEmailConsent(emailConsent: boolean) {
  if (!state.userId) return;
  const before = state.emailConsent;
  setState({ emailConsent });
  try {
    await saveAccount({ emailConsent });
  } catch {
    setState({ emailConsent: before });
    toast.show({ message: "That choice could not be saved" });
  }
}

/** Pieces added on this phone while signed out, not counting the sample clothes. */
export function devicePieces(): WardrobeItem[] {
  const taken = new Set(((account[KEYS.items] as WardrobeItem[] | undefined) ?? []).map((item) => item.id));
  return ((values[KEYS.items] as WardrobeItem[] | undefined) ?? []).filter((item) => !isSampleItem(item.id) && !taken.has(item.id));
}
/** Copies this phone's own pieces into the signed-in account. */
export function importDevicePieces() {
  const pieces = devicePieces();
  if (!state.userId || state.status !== "ready" || !pieces.length) return 0;
  write(KEYS.items, [...pieces, ...((account[KEYS.items] as WardrobeItem[] | undefined) ?? [])]);
  return pieces.length;
}

function useVersion() {
  useSyncExternalStore(subscribe, () => version, () => version);
  return state.userId ? state.status === "ready" : ready;
}

export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const NO_ITEMS: WardrobeItem[] = [];

export function useWardrobe() {
  const isReady = useVersion();
  // The sample clothes are for people who have not signed in; an account starts empty.
  const fallback = () => (state.userId ? NO_ITEMS : SEED_ITEMS);
  const items = read<WardrobeItem[]>(KEYS.items, fallback());
  const setItems = (next: WardrobeItem[]) => write(KEYS.items, next);
  const current = () => read<WardrobeItem[]>(KEYS.items, fallback());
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

/** Removes everything this app saved on the phone. A signed-in account is not touched. */
export async function eraseStore() {
  values = {};
  emit();
  await AsyncStorage.multiRemove(Object.values(KEYS));
}
