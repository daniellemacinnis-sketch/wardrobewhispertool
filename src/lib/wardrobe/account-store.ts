import { useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import type { WardrobeItem } from './types';
import { PALETTE_KEY } from './colour-palette';

type Values = Record<string, unknown>;
type Status = { userId: string | null; ready: boolean; saving: boolean; error: string; displayName: string };
let status: Status = { userId: null, ready: false, saving: false, error: '', displayName: '' };
let values: Values = {};
let generation = 0;
let revision = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let pending: Promise<void> | undefined;
const subscribers = new Set<() => void>();
function notify() { status = { ...status }; subscribers.forEach((listener) => listener()); }
export function useAccountState() {
  return useSyncExternalStore((listener) => { subscribers.add(listener); return () => subscribers.delete(listener); }, () => status, () => INITIAL);
}
const INITIAL: Status = { userId: null, ready: false, saving: false, error: '', displayName: '' };

export function accountRead<T>(key: string, fallback: T): T {
  if (status.userId) return (values[key] as T | undefined) ?? fallback;
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; }
}
export function accountWrite<T>(key: string, value: T) {
  if (!status.ready) throw new Error('Your wardrobe is still loading.');
  if (!status.userId) { localStorage.setItem(key, JSON.stringify(value)); return; }
  values = { ...values, [key]: value };
  revision++;
  status.saving = true;
  status.error = '';
  notify();
  clearTimeout(timer);
  timer = setTimeout(() => { void flushAccount().catch(() => {}); }, 350);
}

type PhotoRecord = { imageStoragePath?: string; imageUrl?: string; originalStoragePath?: string; originalImageUrl?: string };
const PHOTO_LIST_KEYS = ['ww:items:v1', 'ww:instagram-ideas:v1', 'ww:pinterest-ideas:v1'] as const;
async function signAll(source: Values) {
  const out: Values = {};
  for (const key of PHOTO_LIST_KEYS) if (Array.isArray(source[key])) out[key] = await signItems(source[key] as PhotoRecord[]);
  return out;
}
async function uploadAll(source: Values, userId: string) {
  const out: Values = {};
  for (const key of PHOTO_LIST_KEYS) if (Array.isArray(source[key])) out[key] = await uploadItems(source[key] as PhotoRecord[], userId);
  return out;
}
async function signItems<T extends PhotoRecord>(items: T[]) {
  return Promise.all(items.map(async (item) => {
    const next = { ...item };
    for (const [pathKey, urlKey] of [['imageStoragePath', 'imageUrl'], ['originalStoragePath', 'originalImageUrl']] as const) {
      const path = item[pathKey];
      if (!path) continue;
      const { data, error } = await supabase.storage.from('wardrobe-private').createSignedUrl(path, 3600);
      if (error) throw error;
      next[urlKey] = data.signedUrl;
    }
    return next;
  }));
}

async function uploadItems<T extends PhotoRecord>(items: T[], userId: string) {
  return Promise.all(items.map(async (item) => {
    const next = { ...item };
    for (const [pathKey, urlKey] of [['imageStoragePath', 'imageUrl'], ['originalStoragePath', 'originalImageUrl']] as const) {
      const url = item[urlKey];
      if (!url?.startsWith('data:')) continue;
      const blob = await (await fetch(url)).blob();
      const path = `${userId}/${crypto.randomUUID()}`;
      const { error } = await supabase.storage.from('wardrobe-private').upload(path, blob, { contentType: blob.type });
      if (error) throw error;
      next[pathKey] = path;
      delete next[urlKey];
    }
    for (const [pathKey, urlKey] of [['imageStoragePath', 'imageUrl'], ['originalStoragePath', 'originalImageUrl']] as const) {
      if (next[pathKey]) delete next[urlKey];
    }
    return next;
  }));
}

export async function initializeAccount(userId: string | null) {
  if (status.ready && status.userId === userId) return;
  const current = ++generation;
  clearTimeout(timer);
  values = {}; revision = 0;
  status = { userId, ready: !userId, saving: false, error: '', displayName: '' }; notify();
  if (!userId) return;
  try {
    const [wardrobe, profile] = await Promise.all([
      supabase.from('wardrobes').select('contents').eq('user_id', userId).maybeSingle(),
      supabase.from('profiles').select('display_name, preferences, colour_palette').eq('id', userId).single(),
    ]);
    if (wardrobe.error) throw wardrobe.error;
    if (profile.error) throw profile.error;
    const contents = (wardrobe.data?.contents ?? {}) as Values;
    const signed = await signAll({ 'ww:items:v1': [], ...contents });
    if (generation !== current) return;
    values = { ...contents, ...signed, 'ww:prefs:v1': profile.data.preferences, [PALETTE_KEY]: profile.data.colour_palette };
    status = { ...status, ready: true, displayName: profile.data.display_name }; notify();
  } catch (error) {
    if (generation !== current) return;
    status.error = error instanceof Error ? error.message : 'Your wardrobe could not be loaded.';
    notify();
  }
}

export async function flushAccount(): Promise<void> {
  clearTimeout(timer);
  if (pending) { await pending; if (status.saving) return flushAccount(); return; }
  if (status.error && !status.saving) throw new Error(status.error);
  if (!status.userId || !status.ready || !status.saving) return;
  const userId = status.userId;
  const current = generation;
  pending = (async () => {
    try {
      while (status.saving && generation === current) {
        const version = revision;
        const snapshot = { ...values };
        const uploaded = await uploadAll(snapshot, userId);
        const { ['ww:prefs:v1']: preferences, [PALETTE_KEY]: palette, ...rest } = snapshot;
        const contents: Values = { ...rest, ...uploaded };
        if (generation !== current) return;
        const wardrobe = await supabase.from('wardrobes').upsert({ user_id: userId, contents: contents as NonNullable<Json>, updated_at: new Date().toISOString() });
        if (wardrobe.error) throw wardrobe.error;
        if (preferences || palette) {
          const profile = await supabase.from('profiles').update({
            ...(preferences ? { preferences: preferences as NonNullable<Json> } : {}),
            ...(palette ? { colour_palette: palette as NonNullable<Json> } : {}),
          }).eq('id', userId);
          if (profile.error) throw profile.error;
        }
        if (generation !== current) return;
        if (revision === version) {
          const signedLists = await signAll(uploaded);
          if (revision !== version || generation !== current) continue;
          values = { ...values, ...signedLists };
          status.saving = false; status.error = ''; notify();
        }
      }
    } catch (error) {
      if (generation === current) {
        status.saving = false;
        status.error = error instanceof Error ? error.message : 'Changes could not be saved. Please retry.';
        notify();
      }
      throw error;
    } finally { pending = undefined; }
  })();
  return pending;
}

export function retryAccountSave() { status.saving = true; notify(); return flushAccount(); }
export async function saveDisplayName(displayName: string) {
  if (!status.userId) return;
  const { error } = await supabase.from('profiles').update({ display_name: displayName.trim() }).eq('id', status.userId);
  if (error) throw error;
  status.displayName = displayName.trim(); notify();
}

export function importDeviceWardrobe() {
  if (!status.userId || !status.ready) return;
  const raw = localStorage.getItem('ww:items:v1');
  if (!raw) return;
  const imported = JSON.parse(raw) as WardrobeItem[];
  const current = (values['ww:items:v1'] ?? []) as WardrobeItem[];
  const ids = new Set(current.map((item) => item.id));
  accountWrite('ww:items:v1', [...current, ...imported.filter((item) => !ids.has(item.id))]);
}

export async function refreshAccountPhotos() {
  if (!status.userId || !status.ready || status.saving) return;
  const current = generation;
  const version = revision;
  const signed = await signAll(values);
  if (generation === current && revision === version) { values = { ...values, ...signed }; notify(); }
}

/** Records, once per account, that the signed-in person finished the Colour palette quiz. */
export async function recordColourQuizFinished() {
  if (!status.userId) return;
  const { error } = await supabase.from('profiles').update({ colour_quiz_completed_at: new Date().toISOString() }).eq('id', status.userId).is('colour_quiz_completed_at', null);
  if (error) console.error('Colour quiz completion was not recorded.', error.message);
}
