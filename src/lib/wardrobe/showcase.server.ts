import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database, Json } from '@/integrations/supabase/types';
import { publicPiece } from './public-piece';
import { listedInGallery, type ShowcaseSource } from './showcase-rules';
import type { WardrobeItem } from './types';

/** Publishes the chosen pieces of the caller's saved wardrobe as a showcase, copying only what is safe to share. */
export async function createShare(
  supabase: SupabaseClient<Database>,
  userId: string,
  input: { title: string; itemIds: string[] },
  source: ShowcaseSource,
) {
  const result = await supabase.from('wardrobes').select('contents').eq('user_id', userId).single();
  if (result.error) throw result.error;
  const contents = result.data.contents as Record<string, unknown>;
  const catalogue = (contents['ww:items:v1'] ?? []) as WardrobeItem[];
  const ids = new Set(input.itemIds);
  const selected = catalogue.filter((item) => ids.has(item.id));
  if (selected.length !== ids.size) throw new Error('Some selected pieces are not in your saved wardrobe.');
  const items = await Promise.all(selected.map(async (item) => {
    const safe = publicPiece(item);
    if (item.imageStoragePath) {
      const photo = await supabase.storage.from('wardrobe-private').download(item.imageStoragePath);
      if (photo.error) throw photo.error;
      const bytes = new Uint8Array(await photo.data.arrayBuffer());
      if (bytes.length > 6_000_000) throw new Error('A photo is too large to share.');
      let binary = '';
      for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      safe.imageUrl = `data:${photo.data.type};base64,${btoa(binary)}`;
    }
    return safe;
  }));
  const share = await supabase.from('wardrobe_shares')
    .insert({ user_id: userId, title: input.title, items: items as unknown as NonNullable<Json>, is_published: true, listed: listedInGallery(source) })
    .select('id')
    .single();
  if (share.error) throw share.error;
  return share.data;
}

/** One published showcase, opened by its link. Works for private share links too, which the gallery never lists. */
export async function readShareByLink(id: string) {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const result = await supabaseAdmin.from('wardrobe_shares').select('id,title,items,created_at').eq('id', id).eq('is_published', true).limit(1);
  if (result.error) throw result.error;
  return result.data;
}
