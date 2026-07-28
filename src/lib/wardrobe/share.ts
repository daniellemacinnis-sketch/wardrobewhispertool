import type { Category, Pattern, Season, Warmth, Formality } from "./types";

// A trimmed WardrobeItem safe to embed in a shareable URL.
export interface SharedItem {
  id: string;
  name: string;
  category: Category;
  color: string;
  colorHex: string;
  pattern: Pattern;
  season: Season;
  warmth: Warmth;
  formality: Formality;
  imageUrl?: string;
}

export interface SharedCapsule {
  v: 1;
  name: string;
  description?: string;
  items: SharedItem[];
  sharedAt: number;
}

const utf8ToBase64Url = (s: string) => {
  // browser + worker safe (avoids `Buffer` requirement in the client bundle)
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  const b64 = typeof btoa !== "undefined"
    ? btoa(bin)
    : // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (globalThis as any).Buffer.from(bin, "binary").toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
};

const base64UrlToUtf8 = (s: string) => {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = typeof atob !== "undefined"
    ? atob(b64)
    : // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (globalThis as any).Buffer.from(b64, "base64").toString("binary");
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
};

export function encodeSharePayload(c: SharedCapsule): string {
  return utf8ToBase64Url(JSON.stringify(c));
}

export function decodeSharePayload(encoded: string): SharedCapsule {
  const parsed = JSON.parse(base64UrlToUtf8(encoded)) as SharedCapsule;
  if (!parsed || parsed.v !== 1 || !Array.isArray(parsed.items)) {
    throw new Error("Invalid capsule payload");
  }
  return parsed;
}
