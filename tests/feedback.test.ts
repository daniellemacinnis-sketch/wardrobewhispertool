import { expect, test } from 'bun:test';
import {
  feedbackCsv,
  feedbackInputSchema,
  firstName,
  foundingTesterNames,
  shouldPromptFeedback,
  type FeedbackAdminRow,
} from '../src/lib/wardrobe/feedback';
import { firstWinComplete, firstWinSteps } from '../src/lib/wardrobe/first-win';

const valid = {
  hopedFor: 'Plan useful outfits', annoyance: 'Adding photos was slow', recommendation: 8,
  quoteWithFirstName: false, foundingTester: false, pagePath: '/wardrobe', utmSource: 'instagram',
};

test('feedback validates both answers, a local page and a score from 0 to 10', () => {
  expect(feedbackInputSchema.parse(valid)).toEqual(valid);
  expect(feedbackInputSchema.safeParse({ ...valid, recommendation: 11 }).success).toBe(false);
  expect(feedbackInputSchema.safeParse({ ...valid, recommendation: -1 }).success).toBe(false);
  expect(feedbackInputSchema.safeParse({ ...valid, pagePath: 'https://example.test' }).success).toBe(false);
  expect(feedbackInputSchema.safeParse({ ...valid, hopedFor: ' ' }).success).toBe(false);
});

test('the automatic form waits for the third separate day and appears only once', () => {
  expect(shouldPromptFeedback(2, false, false)).toBe(false);
  expect(shouldPromptFeedback(3, false, false)).toBe(true);
  expect(shouldPromptFeedback(4, false, false)).toBe(true);
  expect(shouldPromptFeedback(3, true, false)).toBe(false);
  expect(shouldPromptFeedback(3, false, true)).toBe(false);
});

test('founding testers require consent and a signed-in first name, with the newest last', () => {
  const rows = [
    { userId: 'new', displayName: 'Nadia Example', createdAt: '2026-12-03T00:00:00Z', foundingTester: true },
    { userId: 'old', displayName: '  Danielle MacInnis ', createdAt: '2026-12-01T00:00:00Z', foundingTester: true },
    { userId: 'private', displayName: 'Private Person', createdAt: '2026-12-02T00:00:00Z', foundingTester: false },
    { userId: null, displayName: '', createdAt: '2026-12-04T00:00:00Z', foundingTester: true },
    { userId: 'old', displayName: 'Danielle Changed', createdAt: '2026-12-05T00:00:00Z', foundingTester: true },
  ];
  expect(foundingTesterNames(rows)).toEqual(['Danielle', 'Nadia']);
  expect(firstName('')).toBe('');
});

test('the first-win checklist ticks at five pieces, an outfit and feedback, then completes', () => {
  expect(firstWinSteps({ itemCount: 4, hasOutfit: false, hasFeedback: false }).map((step) => step.done)).toEqual([false, false, false]);
  expect(firstWinSteps({ itemCount: 5, hasOutfit: true, hasFeedback: false }).map((step) => step.done)).toEqual([true, true, false]);
  expect(firstWinComplete({ itemCount: 5, hasOutfit: true, hasFeedback: true })).toBe(true);
  expect(firstWinComplete({ itemCount: 6, hasOutfit: true, hasFeedback: false })).toBe(false);
});

test('feedback CSV escapes answers and keeps anonymous and consent fields explicit', () => {
  const row: FeedbackAdminRow = {
    id: 'one', userId: null, displayName: '', hopedFor: 'A "useful" wardrobe', annoyance: 'Nothing',
    recommendation: 10, quoteWithFirstName: false, foundingTester: false, pagePath: '/', utmSource: null,
    createdAt: '2026-12-03T00:00:00Z',
  };
  const csv = feedbackCsv([row]);
  expect(csv).toContain('"anonymous"');
  expect(csv).toContain('"A ""useful"" wardrobe"');
  expect(csv).toContain('"recommendation","quote_with_first_name","founding_tester"');
});
