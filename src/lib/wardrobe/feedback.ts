import { z } from 'zod';

export const FEEDBACK_AUTO_PROMPT_KEY = 'ww:feedback-auto-prompted:v1';

export const feedbackInputSchema = z.object({
  hopedFor: z.string().trim().min(1, 'Tell us what you hoped for.').max(2000, 'Keep this under 2,000 characters.'),
  annoyance: z.string().trim().min(1, 'Tell us one thing that annoyed you or stopped you.').max(2000, 'Keep this under 2,000 characters.'),
  recommendation: z.number().int().min(0).max(10),
  quoteWithFirstName: z.boolean(),
  foundingTester: z.boolean(),
  pagePath: z.string().trim().min(1).max(300).regex(/^\/(?!\/)/, 'Page must be a local path.'),
  utmSource: z.string().trim().max(200),
});

export type FeedbackInput = z.infer<typeof feedbackInputSchema>;

export type FeedbackAdminRow = {
  id: string;
  userId: string | null;
  displayName: string;
  hopedFor: string;
  annoyance: string;
  recommendation: number;
  quoteWithFirstName: boolean;
  foundingTester: boolean;
  pagePath: string;
  utmSource: string | null;
  createdAt: string;
};

export function shouldPromptFeedback(activityDays: number, alreadyPrompted: boolean, hasSubmitted: boolean) {
  return activityDays >= 3 && !alreadyPrompted && !hasSubmitted;
}

export function firstName(displayName: string) {
  return displayName.trim().split(/\s+/)[0]?.slice(0, 50) ?? '';
}

export type FoundingConsentRow = {
  userId: string | null;
  displayName: string;
  createdAt: string;
  foundingTester: boolean;
};

/** One entry per consenting account, in consent order so the newest is last. */
export function foundingTesterNames(rows: FoundingConsentRow[]) {
  const byUser = new Map<string, { name: string; createdAt: string }>();
  for (const row of [...rows].sort((a, b) => a.createdAt.localeCompare(b.createdAt))) {
    const name = firstName(row.displayName);
    if (!row.foundingTester || !row.userId || !name || byUser.has(row.userId)) continue;
    byUser.set(row.userId, { name, createdAt: row.createdAt });
  }
  return [...byUser.values()]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .map((row) => row.name);
}

function csvCell(value: string | number | boolean | null) {
  const text = value === null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export function feedbackCsv(rows: FeedbackAdminRow[]) {
  const header = ['created_at', 'user_id', 'display_name', 'page_path', 'utm_source', 'hoped_for', 'annoyance', 'recommendation', 'quote_with_first_name', 'founding_tester'];
  const lines = rows.map((row) => [
    row.createdAt, row.userId ?? 'anonymous', row.displayName, row.pagePath, row.utmSource,
    row.hopedFor, row.annoyance, row.recommendation, row.quoteWithFirstName, row.foundingTester,
  ].map(csvCell).join(','));
  return `\uFEFF${header.map(csvCell).join(',')}\n${lines.join('\n')}`;
}
