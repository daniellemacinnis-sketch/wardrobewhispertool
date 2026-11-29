import { supabase } from '@/integrations/supabase/client';

export const HOW_HEARD_OPTIONS = [
  'Instagram',
  'Pinterest',
  'Facebook group',
  'A friend',
  'A stylist or creator',
  'Email newsletter',
  'Other',
] as const;

export type HowHeard = (typeof HOW_HEARD_OPTIONS)[number];
export type SignupAttribution = {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
};

type PendingSignup = SignupAttribution & {
  how_heard: HowHeard | '';
  email_consent: boolean;
  answered_at: string;
  saved_at: number;
};

const FIRST_LANDING_KEY = 'ww:first-landing:v1';
const PENDING_SOCIAL_KEY = 'ww:pending-social-signup:v1';
const EMPTY_ATTRIBUTION: SignupAttribution = { utm_source: '', utm_medium: '', utm_campaign: '' };

function clean(value: string | null | undefined) {
  return value?.trim().slice(0, 200) ?? '';
}

export function attributionFromSearch(search: string | URLSearchParams): SignupAttribution {
  const params = typeof search === 'string' ? new URLSearchParams(search) : search;
  return {
    utm_source: clean(params.get('utm_source')),
    utm_medium: clean(params.get('utm_medium')),
    utm_campaign: clean(params.get('utm_campaign')),
  };
}

export function captureFirstLandingAttribution() {
  if (typeof window === 'undefined') return;
  try {
    if (window.localStorage.getItem(FIRST_LANDING_KEY) !== null) return;
    window.localStorage.setItem(FIRST_LANDING_KEY, JSON.stringify(attributionFromSearch(window.location.search)));
  } catch {
    // Sign-up still works when browser storage is unavailable.
  }
}

export function readFirstLandingAttribution(): SignupAttribution {
  if (typeof window === 'undefined') return EMPTY_ATTRIBUTION;
  try {
    const raw = window.localStorage.getItem(FIRST_LANDING_KEY);
    if (!raw) return EMPTY_ATTRIBUTION;
    const value = JSON.parse(raw) as Record<string, unknown>;
    return {
      utm_source: clean(typeof value.utm_source === 'string' ? value.utm_source : ''),
      utm_medium: clean(typeof value.utm_medium === 'string' ? value.utm_medium : ''),
      utm_campaign: clean(typeof value.utm_campaign === 'string' ? value.utm_campaign : ''),
    };
  } catch {
    return EMPTY_ATTRIBUTION;
  }
}

export function normaliseHowHeard(value: string): HowHeard | '' {
  return (HOW_HEARD_OPTIONS as readonly string[]).includes(value) ? value as HowHeard : '';
}

export function createSignupMetadata(howHeard: string, emailConsent: boolean, attribution = readFirstLandingAttribution()) {
  return {
    how_heard: normaliseHowHeard(howHeard),
    ...attribution,
    email_consent: emailConsent,
  };
}

export function savePendingSocialSignup(howHeard: string, emailConsent: boolean) {
  const pending: PendingSignup = {
    ...createSignupMetadata(howHeard, emailConsent),
    answered_at: new Date().toISOString(),
    saved_at: Date.now(),
  };
  window.localStorage.setItem(PENDING_SOCIAL_KEY, JSON.stringify(pending));
}

export async function completePendingSocialSignup(userId: string) {
  if (typeof window === 'undefined') return;
  const raw = window.localStorage.getItem(PENDING_SOCIAL_KEY);
  if (!raw) return;
  try {
    const pending = JSON.parse(raw) as PendingSignup;
    if (!pending.saved_at || Date.now() - pending.saved_at > 60 * 60 * 1000) {
      window.localStorage.removeItem(PENDING_SOCIAL_KEY);
      return;
    }
    const { data: profile, error: readError } = await supabase
      .from('profiles')
      .select('created_at, email_consent_at')
      .eq('id', userId)
      .single();
    if (readError) throw readError;
    const accountAge = Date.now() - Date.parse(profile.created_at);
    if (profile.email_consent_at || accountAge > 15 * 60 * 1000 || accountAge < 0) {
      window.localStorage.removeItem(PENDING_SOCIAL_KEY);
      return;
    }
    const { error } = await supabase.from('profiles').update({
      how_heard: normaliseHowHeard(pending.how_heard) || null,
      utm_source: clean(pending.utm_source) || null,
      utm_medium: clean(pending.utm_medium) || null,
      utm_campaign: clean(pending.utm_campaign) || null,
      email_consent: pending.email_consent === true,
      email_consent_at: pending.answered_at,
    }).eq('id', userId);
    if (error) throw error;
    window.localStorage.removeItem(PENDING_SOCIAL_KEY);
  } catch {
    // Keep the pending answers so a later refresh can retry without losing them.
  }
}

/** Social sign-ups skip the sign-up questions; they answer them once on the welcome screen. */
export async function needsWelcomeQuestions(userId: string, provider: string | undefined) {
  if (!provider || provider === 'email') return false;
  const { data, error } = await supabase.from('profiles').select('email_consent_at').eq('id', userId).maybeSingle();
  if (error || !data) return false;
  return !data.email_consent_at;
}

export async function saveWelcomeAnswers(userId: string, howHeard: string, emailConsent: boolean) {
  const metadata = createSignupMetadata(howHeard, emailConsent);
  const { error } = await supabase.from('profiles').update({
    how_heard: metadata.how_heard || null,
    utm_source: metadata.utm_source || null,
    utm_medium: metadata.utm_medium || null,
    utm_campaign: metadata.utm_campaign || null,
    email_consent: metadata.email_consent,
    email_consent_at: new Date().toISOString(),
  }).eq('id', userId);
  if (error) throw error;
}
