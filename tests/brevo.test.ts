import { expect, test } from 'bun:test';
import { brevoAction, brevoContactBody } from '../src/lib/wardrobe/brevo';

test('only people who ticked the box are added', () => {
  expect(brevoAction(true, 'not_opted_in')).toBe('add');
  expect(brevoAction(true, 'failed')).toBe('add');
  expect(brevoAction(true, 'synced')).toBe('none');
  expect(brevoAction(false, 'not_opted_in')).toBe('none');
});
test('unticking removes a synced contact', () => {
  expect(brevoAction(false, 'synced')).toBe('remove');
});
test('source falls back to utm_source when how-heard was skipped', () => {
  const body = brevoContactBody({ email: 'a@b.co', displayName: 'Ann', howHeard: null, utmSource: 'insta', today: '2026-11-30' });
  expect(body).toEqual({ email: 'a@b.co', attributes: { FIRSTNAME: 'Ann', WW_SOURCE: 'insta', WW_CONSENT_DATE: '2026-11-30' }, listIds: [23], updateEnabled: true });
  expect(brevoContactBody({ email: 'a@b.co', displayName: 'Ann', howHeard: 'Pinterest', utmSource: 'insta', today: '2026-11-30' }).attributes.WW_SOURCE).toBe('Pinterest');
});
