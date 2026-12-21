// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

export interface DeleteAccountOutput {
  saved: boolean;
}
/** Deletes the signed-in person's account, wardrobe and private photos for good. */
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface GetAccountOutput {
  displayName: string;
  emailConsent: boolean;
  values: {
    [k: string]: unknown | undefined;
  };
}
/** The signed-in person's wardrobe, settings and colour palette, shared with the website. */
export function getAccount(): Promise<GetAccountOutput> {
  return api.get<GetAccountOutput>(`/api/public/account`);
}

export interface GetAppLinksOutput {
  siteUrl: string;
  resetPasswordUrl: string;
  privacyUrl: string;
  supportUrl: string;
  contactEmail: string;
}
/** The website pages the phone app sends people to. */
export function getAppLinks(): Promise<GetAppLinksOutput> {
  return api.get<GetAppLinksOutput>(`/api/public/links`);
}

export interface ListMyShowcasesOutput {
  showcases: {
    id: string;
    title: string;
    createdAt: string;
    url: string;
  }[];
}
/** The signed-in person's own showcases, each with its share link. Never anyone else's. */
export function listMyShowcases(): Promise<ListMyShowcasesOutput> {
  return api.get<ListMyShowcasesOutput>(`/api/public/showcases`);
}

export interface PublishShowcaseInput {
  title: string;
  /**
   * @minItems 1
   * @maxItems 30
   */
  itemIds: string[];
}
export interface PublishShowcaseOutput {
  id: string;
  title: string;
  createdAt: string;
  url: string;
}
/** Publishes chosen pieces as a private share link that is never listed in the public gallery. */
export function publishShowcase(input: PublishShowcaseInput): Promise<PublishShowcaseOutput> {
  return api.post<PublishShowcaseOutput>(`/api/public/showcases`, input);
}

export interface RemoveShowcaseInput {
  id: string;
}
export interface RemoveShowcaseOutput {
  saved: boolean;
}
/** Stops sharing one of the signed-in person's showcases, so its link no longer opens. */
export function removeShowcase(input: RemoveShowcaseInput): Promise<RemoveShowcaseOutput> {
  const { id, ...rest } = input;
  return api.delete<RemoveShowcaseOutput>(`/api/public/showcases/${encodeURIComponent(String(id))}` + "?input=" + encodeURIComponent(JSON.stringify(rest)));
}

export interface SaveAccountInput {
  values?: {
    [k: string]: unknown | undefined;
  };
  displayName?: string;
  emailConsent?: boolean;
}
export interface SaveAccountOutput {
  saved: boolean;
}
/** Saves the wardrobe values the phone changed, leaving the rest of the account as it is. */
export function saveAccount(input: SaveAccountInput = {}): Promise<SaveAccountOutput> {
  return api.patch<SaveAccountOutput>(`/api/public/account`, input);
}

export interface StartSessionOutput {
  saved: boolean;
}
/** Records a day of use and brings the email tips list in line with the person's choice. */
export function startSession(): Promise<StartSessionOutput> {
  return api.post<StartSessionOutput>(`/api/public/account/session`);
}

export interface SubmitFeedbackInput {
  hopedFor: string;
  annoyance: string;
  recommendation: number;
  quoteWithFirstName: boolean;
  foundingTester: boolean;
  screen: string;
}
export interface SubmitFeedbackOutput {
  saved: boolean;
}
/** Saves feedback from the signed-in person beside the feedback given on the website. */
export function submitFeedback(input: SubmitFeedbackInput): Promise<SubmitFeedbackOutput> {
  return api.post<SubmitFeedbackOutput>(`/api/public/feedback`, input);
}

export interface UploadPhotoInput {
  base64: string;
  contentType: "image/jpeg" | "image/png";
}
export interface UploadPhotoOutput {
  path: string;
  url: string;
}
/** Stores one photo of a piece in the signed-in person's private photo folder. */
export function uploadPhoto(input: UploadPhotoInput): Promise<UploadPhotoOutput> {
  return api.post<UploadPhotoOutput>(`/api/public/account/photos`, input);
}
