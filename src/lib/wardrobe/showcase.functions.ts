import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import { createShare, readShareByLink } from './showcase.server';

export const readShowcase = createServerFn({method:'GET'}).inputValidator((input:{id?:string;page?:number}) => z.object({id:z.string().uuid().optional(),page:z.number().int().min(0).max(10000).default(0)}).parse(input)).handler(async ({data}) => {
  if (data.id) return readShareByLink(data.id);
  const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
  if (!url || !key) throw new Error('Showcase is temporarily unavailable.');
  const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers); if(key.startsWith('sb_'))headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
  const query=client.from('wardrobe_shares').select('id,title,items,created_at').eq('is_published',true).eq('listed',true).order('created_at',{ascending:false});
  const result=await query.range(data.page*12,data.page*12+11);
  if(result.error)throw result.error;
  return result.data;
});

export const publishWardrobe = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{title:string;itemIds:string[]})=>z.object({title:z.string().trim().min(1).max(100),itemIds:z.array(z.string().min(1).max(100)).min(1).max(30)}).parse(input)).handler(async({data,context})=>{
  return createShare(context.supabase,context.userId,data,'website');
});

export const myShares=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async({context})=>{
  const result=await context.supabase.from('wardrobe_shares').select('id,title,created_at').eq('user_id',context.userId).order('created_at',{ascending:false}).limit(100);
  if(result.error)throw result.error;return result.data;
});
export const removeShare=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((input:{id:string})=>z.object({id:z.string().uuid()}).parse(input)).handler(async({data,context})=>{
 const result=await context.supabase.from('wardrobe_shares').delete().eq('id',data.id).eq('user_id',context.userId);
 if(result.error)throw result.error;return {success:true};
});