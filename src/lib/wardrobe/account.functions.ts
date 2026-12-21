import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { buildSignupReport, type SignupAccount } from './signup-report';

export const recordAccountActivity = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const now = new Date();
    const { error } = await context.supabase.from('account_activity').upsert({
      user_id: context.userId,
      activity_date: now.toISOString().slice(0, 10),
      last_seen_at: now.toISOString(),
    }, { onConflict: 'user_id,activity_date' });
    if (error) throw error;
    return { recorded: true };
  });

export const deleteMyAccount = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const userId = context.userId;
    const storage = supabaseAdmin.storage.from('wardrobe-private');
    const folders = [userId];
    const paths: string[] = [];

    while (folders.length) {
      const folder = folders.pop()!;
      let offset = 0;
      while (true) {
        const { data: entries, error } = await storage.list(folder, { limit: 1000, offset });
        if (error) throw error;
        for (const entry of entries) {
          const path = `${folder}/${entry.name}`;
          if (entry.id === null) folders.push(path);
          else paths.push(path);
        }
        if (entries.length < 1000) break;
        offset += 1000;
      }
    }

    if (paths.length) {
      for (let index = 0; index < paths.length; index += 100) {
        const { error } = await storage.remove(paths.slice(index, index + 100));
        if (error) throw error;
      }
    }

    for (const table of ['wardrobe_shares', 'wardrobes', 'account_activity', 'feedback', 'user_roles'] as const) {
      const { error } = await supabaseAdmin.from(table).delete().eq('user_id', userId);
      if (error) throw error;
    }
    const { error: profileError } = await supabaseAdmin.from('profiles').delete().eq('id', userId);
    if (profileError) throw profileError;
    const { error } = await supabaseAdmin.auth.admin.deleteUser(userId);
    if (error) throw error;
    return { deleted: true };
  });

/** Tells an owner-only screen whether the signed-in person is the owner. */
export const getIsOwner = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' });
    if (error) throw error;
    return { allowed: Boolean(isAdmin) };
  });

export const getSignupAnalytics = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc('has_role', {
      _user_id: context.userId,
      _role: 'admin',
    });
    if (roleError) throw roleError;
    if (!isAdmin) return { allowed: false as const };

    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const authUsers = [];
    let authPage = 1;
    while (true) {
      const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: authPage, perPage: 1000 });
      if (error) throw error;
      authUsers.push(...data.users);
      if (data.users.length < 1000) break;
      authPage += 1;
    }

    const profiles = [];
    const wardrobes = [];
    const activities = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin.from('profiles')
        .select('id, display_name, created_at, how_heard, utm_source, utm_medium, utm_campaign, email_consent, email_consent_at, brevo_sync, colour_quiz_completed_at')
        .range(from, from + 999);
      if (error) throw error;
      profiles.push(...data);
      if (data.length < 1000) break;
    }
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin.from('wardrobes').select('user_id, contents').range(from, from + 999);
      if (error) throw error;
      wardrobes.push(...data);
      if (data.length < 1000) break;
    }
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabaseAdmin.from('account_activity').select('user_id, last_seen_at').range(from, from + 999);
      if (error) throw error;
      activities.push(...data);
      if (data.length < 1000) break;
    }

    const profileById = new Map(profiles.map((profile) => [profile.id, profile]));
    const wardrobeById = new Map(wardrobes.map((wardrobe) => [wardrobe.user_id, wardrobe]));
    const activityById = new Map<string, string[]>();
    for (const activity of activities) {
      activityById.set(activity.user_id, [...(activityById.get(activity.user_id) ?? []), activity.last_seen_at]);
    }

    const accounts: SignupAccount[] = authUsers.map((account) => {
      const profile = profileById.get(account.id);
      const contents = wardrobeById.get(account.id)?.contents;
      const items = contents && typeof contents === 'object' && !Array.isArray(contents)
        ? contents['ww:items:v1']
        : [];
      return {
        userId: account.id,
        email: account.email ?? '',
        displayName: profile?.display_name ?? '',
        createdAt: account.created_at,
        howHeard: profile?.how_heard ?? null,
        utmSource: profile?.utm_source ?? null,
        utmMedium: profile?.utm_medium ?? null,
        utmCampaign: profile?.utm_campaign ?? null,
        emailConsent: profile?.email_consent ?? false,
        emailConsentAt: profile?.email_consent_at ?? null,
        brevoSync: (profile?.brevo_sync ?? 'not_opted_in') as SignupAccount['brevoSync'],
        wardrobeItems: Array.isArray(items) ? items.length : 0,
        colourQuizCompletedAt: profile?.colour_quiz_completed_at ?? null,
        activityAt: activityById.get(account.id) ?? [],
      };
    });

    return { allowed: true as const, report: buildSignupReport(accounts) };
  });
