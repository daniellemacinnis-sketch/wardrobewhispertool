import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database, Json } from '@/integrations/supabase/types';
import type { WardrobeItem } from './types';
import { publicPiece } from './public-piece';

export const readShowcase = createServerFn({method:'GET'}).inputValidator((input:{id?:string;page?:number}) => z.object({id:z.string().uuid().optional(),page:z.number().int().min(0).max(10000).default(0)}).parse(input)).handler(async ({data}) => {
  const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Showcase is temporarily unavailable.');
  const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers); if(key.startsWith('sb_'))headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
  let query=client.from('wardrobe_shares').select('id,title,items,created_at').eq('is_published',true).order('created_at',{ascending:false});
  if(data.id) query=query.eq('id',data.id);
  const result=await query.range(data.page*12,data.page*12+11);
  if(result.error)throw result.error;
  return result.data;
});

export const publishWardrobe = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{title:string;itemIds:string[]})=>z.object({title:z.string().trim().min(1).max(100),itemIds:z.array(z.string().min(1).max(100)).min(1).max(30)}).parse(input)).handler(async({data,context})=>{
  const result=await context.supabase.from('wardrobes').select('contents').eq('user_id',context.userId).single();
  if(result.error)throw result.error;
  const contents=result.data.contents as Record<string,unknown>;
  const catalogue=(contents['ww:items:v1']??[]) as WardrobeItem[];
  const ids=new Set(data.itemIds);
  const selected=catalogue.filter(item=>ids.has(item.id));
  if(selected.length!==ids.size)throw new Error('Some selected pieces are not in your saved wardrobe.');
  const items=await Promise.all(selected.map(async item=>{
    const safe=publicPiece(item);
    if(item.imageStoragePath){
      const photo=await context.supabase.storage.from('wardrobe-private').download(item.imageStoragePath);
      if(photo.error)throw photo.error;
      const bytes=new Uint8Array(await photo.data.arrayBuffer());
      if(bytes.length>6_000_000)throw new Error('A photo is too large to share.');
      let binary=''; for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
      safe.imageUrl=`data:${photo.data.type};base64,${btoa(binary)}`;
    }
    return safe;
  }));
  const share=await context.supabase.from('wardrobe_shares').insert({user_id:context.userId,title:data.title,items:items as unknown as NonNullable<Json>,is_published:true}).select('id').single();
  if(share.error)throw share.error;return share.data;
});

export const myShares=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const result=await context.supabase.from('wardrobe_shares').select('id,title,created_at').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(100);
  if(result.error)throw result.error;return result.data;
});
export const removeShare=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{id:string})=>z.object({id:z.string().uuid()}).parse(input)).handler(async({data,context})=>{
 const result=await context.supabase.from('wardrobe_shares').delete().eq('id',data.id).eq('user_id',context.userId);
 if(result.error)throw result.error;return {success:true};
});