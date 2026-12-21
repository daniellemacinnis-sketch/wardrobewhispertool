export type SignupAccount = {
  userId: string;
  email: string;
  displayName: string;
  createdAt: string;
  howHeard: string | null;
  utmSource: string | null;
  utmMedium: string | null;
  utmCampaign: string | null;
  emailConsent: boolean;
  emailConsentAt: string | null;
  brevoSync: 'synced' | 'not_opted_in' | 'failed';
  wardrobeItems: number;
  colourQuizCompletedAt: string | null;
  activityAt: string[];
};

export type SignupReportRow = Omit<SignupAccount, 'activityAt'> & {
  returnedWithin7Days: boolean;
};

export type CountEntry = { label: string; count: number };

export type SignupReport = {
  totalAccounts: number;
  accountsPerDay: CountEntry[];
  byHowHeard: CountEntry[];
  byUtmSource: CountEntry[];
  fiveOrMoreItems: number;
  returnedWithin7Days: number;
  colourQuizFinished: number;
  rows: SignupReportRow[];
};

function counts(values: string[]): CountEntry[] {
  const grouped = new Map<string, number>();
  for (const value of values) grouped.set(value, (grouped.get(value) ?? 0) + 1);
  return Array.from(grouped, ([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export function returnedWithinSevenDays(createdAt: string, activityAt: string[]) {
  const signedUp = Date.parse(createdAt);
  if (!Number.isFinite(signedUp)) return false;
  const signupDay = createdAt.slice(0, 10);
  return activityAt.some((value) => {
    const visited = Date.parse(value);
    return Number.isFinite(visited)
      && value.slice(0, 10) > signupDay
      && visited > signedUp
      && visited <= signedUp + 7 * 24 * 60 * 60 * 1000;
  });
}

export function buildSignupReport(accounts: SignupAccount[]): SignupReport {
  const rows = accounts.map(({ activityAt, ...account }) => ({
    ...account,
    returnedWithin7Days: returnedWithinSevenDays(account.createdAt, activityAt),
  })).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    totalAccounts: rows.length,
    accountsPerDay: counts(rows.map((row) => row.createdAt.slice(0, 10))).sort((a, b) => b.label.localeCompare(a.label)),
    byHowHeard: counts(rows.map((row) => row.howHeard || 'Not answered')),
    byUtmSource: counts(rows.map((row) => row.utmSource || 'Direct / unknown')),
    fiveOrMoreItems: rows.filter((row) => row.wardrobeItems >= 5).length,
    returnedWithin7Days: rows.filter((row) => row.returnedWithin7Days).length,
    colourQuizFinished: rows.filter((row) => row.colourQuizCompletedAt).length,
    rows,
  };
}

function csvCell(value: string | number | boolean | null) {
  const text = value === null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function signupReportCsv(rows: SignupReportRow[]) {
  const header = ['email', 'display_name', 'created_at', 'how_heard', 'utm_source', 'utm_medium', 'utm_campaign', 'email_consent', 'email_consent_at', 'brevo_sync', 'wardrobe_items', 'returned_within_7_days'];
  const lines = rows.map((row) => [
    row.email, row.displayName, row.createdAt, row.howHeard, row.utmSource, row.utmMedium,
    row.utmCampaign, row.emailConsent, row.emailConsentAt, row.brevoSync, row.wardrobeItems, row.returnedWithin7Days,
  ].map(csvCell).join(','));
  return `\uFEFF${header.map(csvCell).join(',')}\n${lines.join('\n')}`;
}
