import { expect, test } from 'bun:test';
import { attributionFromSearch, createSignupMetadata } from '../src/lib/wardrobe/signup';
import { greetingForHour } from '../src/lib/wardrobe/greeting';
import { buildSignupReport, returnedWithinSevenDays, signupReportCsv, type SignupAccount } from '../src/lib/wardrobe/signup-report';
import { INSTAGRAM_STORY_SIZE } from '../src/lib/wardrobe/print';

const attribution = { utm_source: 'instagram', utm_medium: 'social', utm_campaign: 'summer' };

function account(patch: Partial<SignupAccount> = {}): SignupAccount {
  return {
    userId: 'one', email: 'one@example.test', displayName: 'One', createdAt: '2026-11-01T09:00:00.000Z',
    howHeard: 'Instagram', utmSource: 'instagram', utmMedium: 'social', utmCampaign: 'summer',
    emailConsent: true, emailConsentAt: '2026-11-01T09:00:00.000Z', wardrobeItems: 5,
    activityAt: ['2026-11-01T09:00:00.000Z', '2026-11-03T08:00:00.000Z'], ...patch,
  };
}

test('signup metadata keeps the selected answer, exact UTM values and unticked consent', () => {
  expect(createSignupMetadata('Pinterest', false, attribution)).toEqual({ how_heard: 'Pinterest', ...attribution, email_consent: false });
  expect(createSignupMetadata('not-an-option', true, attribution).how_heard).toBe('');
  expect(attributionFromSearch('?utm_source=facebook&utm_medium=group&utm_campaign=launch')).toEqual({ utm_source: 'facebook', utm_medium: 'group', utm_campaign: 'launch' });
});

test('the greeting follows morning, afternoon and evening local hours', () => {
  expect(greetingForHour(9)).toBe('Good morning');
  expect(greetingForHour(13)).toBe('Good afternoon');
  expect(greetingForHour(20)).toBe('Good evening');
});

test('a return is on a different day and within seven days of signup', () => {
  expect(returnedWithinSevenDays('2026-11-01T09:00:00.000Z', ['2026-11-01T18:00:00.000Z'])).toBe(false);
  expect(returnedWithinSevenDays('2026-11-01T09:00:00.000Z', ['2026-11-08T09:00:00.000Z'])).toBe(true);
  expect(returnedWithinSevenDays('2026-11-01T09:00:00.000Z', ['2026-11-08T09:00:01.000Z'])).toBe(false);
});

test('signup totals, daily counts, sources, five-item accounts and returns are calculated from accounts', () => {
  const report = buildSignupReport([
    account(),
    account({ userId: 'two', email: 'two@example.test', createdAt: '2026-11-02T10:00:00.000Z', howHeard: null, utmSource: null, wardrobeItems: 4, activityAt: [], emailConsent: false, emailConsentAt: '2026-11-02T10:00:00.000Z' }),
  ]);
  expect(report.totalAccounts).toBe(2);
  expect(report.accountsPerDay).toEqual([{ label: '2026-11-02', count: 1 }, { label: '2026-11-01', count: 1 }]);
  expect(report.byHowHeard).toEqual([{ label: 'Instagram', count: 1 }, { label: 'Not answered', count: 1 }]);
  expect(report.byUtmSource).toEqual([{ label: 'Direct / unknown', count: 1 }, { label: 'instagram', count: 1 }]);
  expect(report.fiveOrMoreItems).toBe(1);
  expect(report.returnedWithin7Days).toBe(1);
});

test('CSV includes the consent answer and answer date with escaped values', () => {
  const csv = signupReportCsv(buildSignupReport([account({ displayName: 'Danielle "Dan"' })]).rows);
  expect(csv).toContain('"email_consent","email_consent_at"');
  expect(csv).toContain('"true","2026-11-01T09:00:00.000Z"');
  expect(csv).toContain('"Danielle ""Dan"""');
});

test('Instagram Story exports have the required pixel dimensions', () => {
  expect(INSTAGRAM_STORY_SIZE).toEqual({ width: 1080, height: 1920 });
});
