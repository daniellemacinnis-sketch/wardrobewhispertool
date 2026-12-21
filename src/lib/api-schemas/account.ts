import { z } from "zod/v4";

/** Saved values keyed by the same names the website uses, such as "ww:items:v1". */
export const AccountValues = z.record(z.string(), z.unknown());

export const Account = z.object({
  displayName: z.string(),
  emailConsent: z.boolean(),
  values: AccountValues,
});

export const SaveAccountInput = z.object({
  values: AccountValues.optional(),
  displayName: z.string().trim().max(80).optional(),
  emailConsent: z.boolean().optional(),
});

export const Saved = z.object({ saved: z.boolean() });

export const UploadPhotoInput = z.object({
  base64: z.string().min(1).max(1_400_000),
  contentType: z.enum(["image/jpeg", "image/png"]),
});
export const UploadedPhoto = z.object({ path: z.string(), url: z.string() });

export const PhoneFeedbackInput = z.object({
  hopedFor: z.string().trim().min(1).max(2000),
  annoyance: z.string().trim().min(1).max(2000),
  recommendation: z.number().int().min(0).max(10),
  quoteWithFirstName: z.boolean(),
  foundingTester: z.boolean(),
  screen: z.string().trim().regex(/^[a-z0-9-]{1,40}$/),
});

export const AppLinks = z.object({
  siteUrl: z.string(),
  resetPasswordUrl: z.string(),
  privacyUrl: z.string(),
  supportUrl: z.string(),
  contactEmail: z.string(),
});

export const PublishShowcaseInput = z.object({
  title: z.string().trim().min(1).max(100),
  itemIds: z.array(z.string().min(1).max(100)).min(1).max(30),
});
export const Showcase = z.object({ id: z.uuid(), title: z.string(), createdAt: z.iso.datetime({ offset: true }), url: z.string() });
export const Showcases = z.object({ showcases: z.array(Showcase) });
export const RemoveShowcaseInput = z.object({ id: z.uuid() });
