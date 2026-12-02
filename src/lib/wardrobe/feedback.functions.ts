import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import type { Database } from '@/integrations/supabase/types';
import {
  feedbackInputSchema,
  foundingTesterNames,
  type FeedbackAdminRow,
  type FeedbackInput,
  type FoundingConsentRow,
} from './feedback';

function insertValues(data: FeedbackInput, userId: string | null) {
  return {
    user_id: userId,
    hoped_for: data.hopedFor,
    annoyance: data.annoyance,
    recommendation: data.recommendation,
    quote_with_first_name: data.quoteWithFirstName,
    founding_tester: data.foundingTester,
    page_path: data.pagePath,
    utm_source: data.utmSource || null,
  };
}

export const submitAnonymousFeedback = createServerFn({ method: 'POST' })
  .inputValidator(feedbackInputSchema)
  .handler(async ({ data }) => {
    const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
    const supabasePublic = createClient<Database>(process.env['SUPABASE_URL']!, key, {
      auth: { persistSession: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith('sb_') && headers.get('Authorization') === `Bearer ${key}`) headers.delete('Authorization');
        headers.set('apikey', key);
        return fetch(input, { ...init, headers });
      } },
    });
    const { error } = await supabasePublic.from('feedback').insert(insertValues(data, null));
    if (error) {
      console.error('Anonymous feedback could not be saved', error.message);
      throw new Error('Your feedback could not be saved. Please try again.');
    }
    return { saved: true };
  });

export const submitMemberFeedback = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(feedbackInputSchema)
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from('feedback').insert(insertValues(data, context.userId));
    if (error) throw new Error('Your feedback could not be saved. Please try again.');
    return { saved: true };
  });

export const getMyFeedbackStatus = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const today = new Date().toISOString().slice(0, 10);
    const { error: activityError } = await context.supabase.from('account_activity').upsert({
      user_id: context.userId,
      activity_date: today,
      last_seen_at: new Date().toISOString(),
    }, { onConflict: 'user_id,activity_date' });
    if (activityError) throw activityError;
    const { count: activityDays, error: countError } = await context.supabase
      .from('account_activity')
      .select('activity_date', { count: 'exact', head: true })
      .eq('user_id', context.userId);
    if (countError) throw countError;

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { count: feedbackCount, error: feedbackError } = await supabaseAdmin
      .from('feedback')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', context.userId);
    if (feedbackError) throw feedbackError;
    return { activityDays: activityDays ?? 0, hasSubmitted: (feedbackCount ?? 0) > 0 };
  });

export const getFoundingTesters = createServerFn({ method: 'GET' }).handler(async () => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const consents: { user_id: string | null; created_at: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin.from('feedback')
      .select('user_id, created_at')
      .eq('founding_tester', true)
      .not('user_id', 'is', null)
      .order('created_at', { ascending: true })
      .range(from, from + 999);
    if (error) throw error;
    consents.push(...data);
    if (data.length < 1000) break;
  }
  const ids = [...new Set(consents.map((row) => row.user_id).filter((id): id is string => !!id))];
  if (!ids.length) return { names: [] };
  const { data: profiles, error } = await supabaseAdmin.from('profiles').select('id, display_name').in('id', ids);
  if (error) throw error;
  const namesById = new Map(profiles.map((profile) => [profile.id, profile.display_name]));
  const rows: FoundingConsentRow[] = consents.map((row) => ({
    userId: row.user_id,
    displayName: row.user_id ? namesById.get(row.user_id) ?? '' : '',
    createdAt: row.created_at,
    foundingTester: true,
  }));
  return { names: foundingTesterNames(rows) };
});

export const getAdminFeedback = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc('has_role', {
      _user_id: context.userId,
      _role: 'admin',
    });
    if (roleError) throw roleError;
    if (!isAdmin) return { allowed: false as const, rows: [] as FeedbackAdminRow[] };

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const feedback = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin.from('feedback')
        .select('id, user_id, hoped_for, annoyance, recommendation, quote_with_first_name, founding_tester, page_path, utm_source, created_at')
        .order('created_at', { ascending: false })
        .range(from, from + 999);
      if (error) throw error;
      feedback.push(...data);
      if (data.length < 1000) break;
    }
    const ids = [...new Set(feedback.map((row) => row.user_id).filter((id): id is string => !!id))];
    const { data: profiles, error: profileError } = ids.length
      ? await supabaseAdmin.from('profiles').select('id, display_name').in('id', ids)
      : { data: [], error: null };
    if (profileError) throw profileError;
    const namesById = new Map(profiles.map((profile) => [profile.id, profile.display_name]));
    const rows: FeedbackAdminRow[] = feedback.map((row) => ({
      id: row.id,
      userId: row.user_id,
      displayName: row.user_id ? namesById.get(row.user_id) ?? '' : '',
      hopedFor: row.hoped_for,
      annoyance: row.annoyance,
      recommendation: row.recommendation,
      quoteWithFirstName: row.quote_with_first_name,
      foundingTester: row.founding_tester,
      pagePath: row.page_path,
      utmSource: row.utm_source,
      createdAt: row.created_at,
    }));
    return { allowed: true as const, rows };
  });
