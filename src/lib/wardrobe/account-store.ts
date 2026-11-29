import { useSyncExternalStore } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Json } from '@/integrations/supabase/types';
import type { WardrobeItem } from './types';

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

async function signItems(items: WardrobeItem[]) {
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

async function uploadItems(items: WardrobeItem[], userId: string) {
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
      supabase.from('profiles').select('display_name, preferences').eq('id', userId).single(),
    ]);
    if (wardrobe.error) throw wardrobe.error;
    if (profile.error) throw profile.error;
    const contents = (wardrobe.data?.contents ?? {}) as Values;
    const items = await signItems((contents['ww:items:v1'] ?? []) as WardrobeItem[]);
    if (generation !== current) return;
    values = { ...contents, 'ww:items:v1': items, 'ww:prefs:v1': profile.data.preferences };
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
        const items = await uploadItems((snapshot['ww:items:v1'] ?? []) as WardrobeItem[], userId);
        const { ['ww:prefs:v1']: preferences, ...contents } = snapshot;
        contents['ww:items:v1'] = items;
        if (generation !== current) return;
        const wardrobe = await supabase.from('wardrobes').upsert({ user_id: userId, contents: contents as Json, updated_at: new Date().toISOString() });
        if (wardrobe.error) throw wardrobe.error;
        if (preferences) {
          const profile = await supabase.from('profiles').update({ preferences: preferences as Json }).eq('id', userId);
          if (profile.error) throw profile.error;
        }
        if (generation !== current) return;
        if (revision === version) {
          const signedItems = await signItems(items);
          if (revision !== version || generation !== current) continue;
          values = { ...values, 'ww:items:v1': signedItems };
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
  const items = await signItems((values['ww:items:v1'] ?? []) as WardrobeItem[]);
  if (generation === current && revision === version) { values = { ...values, 'ww:items:v1': items }; notify(); }
}