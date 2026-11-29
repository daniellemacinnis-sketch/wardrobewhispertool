import { BREVO_LIST_ID, brevoAction, brevoContactBody, type BrevoSyncStatus } from './brevo';

const BREVO_URL = 'https://api.brevo.com/v3';

async function callBrevo(path: string, body: unknown) {
  const key = process.env.BREVO_API_KEY;
  if (!key) { console.error('Brevo sync skipped: BREVO_API_KEY is not configured'); return false; }
  try {
    const response = await fetch(`${BREVO_URL}${path}`, {
      method: 'POST',
      headers: { 'api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      console.error(`Brevo request ${path} failed [${response.status}]: ${await response.text()}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`Brevo request ${path} failed`, error);
    return false;
  }
}

/** Bring Brevo in line with the user's saved consent. Never throws, so sign-up carries on. */
export async function syncBrevoForUser(userId: string, consentUpdate?: boolean): Promise<BrevoSyncStatus> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  if (consentUpdate !== undefined) {
    const { error } = await supabaseAdmin.from('profiles').update({ email_consent: consentUpdate, email_consent_at: new Date().toISOString() }).eq('id', userId);
    if (error) throw error;
  }
  const { data: profile, error } = await supabaseAdmin.from('profiles')
    .select('display_name, how_heard, utm_source, email_consent, brevo_sync').eq('id', userId).maybeSingle();
  if (error || !profile) return 'not_opted_in';
  const status = profile.brevo_sync as BrevoSyncStatus;
  const action = brevoAction(profile.email_consent, status);
  if (action === 'none') return status;
  const { data: account } = await supabaseAdmin.auth.admin.getUserById(userId);
  const email = account.user?.email;
  let next: BrevoSyncStatus = 'failed';
  if (email) {
    const ok = action === 'add'
      ? await callBrevo('/contacts', brevoContactBody({ email, displayName: profile.display_name ?? '', howHeard: profile.how_heard, utmSource: profile.utm_source, today: new Date().toISOString().slice(0, 10) }))
      : await callBrevo(`/contacts/lists/${BREVO_LIST_ID}/contacts/remove`, { emails: [email] });
    if (ok) next = action === 'add' ? 'synced' : 'not_opted_in';
  } else console.error('Brevo sync skipped: account has no email');
  await supabaseAdmin.from('profiles').update({ brevo_sync: next }).eq('id', userId);
  return next;
}
