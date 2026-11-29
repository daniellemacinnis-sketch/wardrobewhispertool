// Pure, browser-safe helpers for resolving a saved inspiration link to a photo.
// No server or framework imports here so the rules can be tested directly.

export type InspirationProvider = 'pinterest' | 'instagram';

const SOURCE_HOSTS: Record<InspirationProvider, string[]> = {
  pinterest: ['pinterest.com', 'pinterest.com.au', 'pinterest.co.uk', 'pin.it'],
  instagram: ['instagram.com'],
};

// Only these content-delivery hosts may be shown as a saved photo.
const IMAGE_HOSTS = ['pinimg.com', 'cdninstagram.com', 'instagram.com'];

const IMAGE_META_KEYS = new Set(['og:image', 'og:image:secure_url', 'twitter:image', 'twitter:image:src']);

function hostAllowed(hostname: string, hosts: string[]) {
  return hosts.some((host) => hostname === host || hostname === `www.${host}` || hostname.endsWith(`.${host}`));
}

export function isSupportedInspirationUrl(raw: string, provider: InspirationProvider): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && hostAllowed(url.hostname, SOURCE_HOSTS[provider]);
  } catch {
    return false;
  }
}

export function isSafeImageUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && hostAllowed(url.hostname, IMAGE_HOSTS);
  } catch {
    return false;
  }
}

/** Read the page's own share photo (og:image / twitter:image) from saved HTML. */
export function extractOpenGraphImage(html: string): string | null {
  for (const tag of html.match(/<meta\b[^>]*>/gi) ?? []) {
    const key = /\b(?:property|name)\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.trim().toLowerCase();
    if (!key || !IMAGE_META_KEYS.has(key)) continue;
    const content = /\bcontent\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1]?.trim();
    if (content && isSafeImageUrl(content)) return content;
  }
  return null;
}
