export type BrevoSyncStatus = 'synced' | 'not_opted_in' | 'failed';
export const BREVO_LIST_ID = 23;

/** What to do with Brevo given the saved consent and the last sync result. */
export function brevoAction(emailConsent: boolean, status: BrevoSyncStatus): 'add' | 'remove' | 'none' {
  if (emailConsent) return status === 'synced' ? 'none' : 'add';
  return status === 'not_opted_in' ? 'none' : 'remove';
}

export function brevoContactBody(input: { email: string; displayName: string; howHeard: string | null; utmSource: string | null; today: string }) {
  return {
    email: input.email,
    attributes: {
      FIRSTNAME: input.displayName,
      WW_SOURCE: input.howHeard || input.utmSource || '',
      WW_CONSENT_DATE: input.today,
    },
    listIds: [BREVO_LIST_ID],
    updateEnabled: true,
  };
}
