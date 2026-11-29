import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { extractOpenGraphImage, isSafeImageUrl, isSupportedInspirationUrl, type InspirationProvider } from './inspiration-preview';

const BROWSER_UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

// Reads only the page's own share photo for a link the user already saved.
// Never returns page text, notes or anything private, and never follows off-site links.
export const resolveInspirationImage = createServerFn({ method: 'GET' })
  .inputValidator((input: { url: string; provider: InspirationProvider }) =>
    z.object({ url: z.string().url().max(2048), provider: z.enum(['pinterest', 'instagram']) }).parse(input),
  )
  .handler(async ({ data }) => {
    if (!isSupportedInspirationUrl(data.url, data.provider)) return { imageUrl: null };
    try {
      const response = await fetch(data.url, {
        headers: { 'User-Agent': BROWSER_UA, Accept: 'text/html,application/xhtml+xml' },
        redirect: 'follow',
        signal: AbortSignal.timeout(9000),
      });
      if (!response.ok) return { imageUrl: null };
      if (!isSupportedInspirationUrl(response.url, data.provider)) return { imageUrl: null };
      const image = extractOpenGraphImage(await response.text());
      return { imageUrl: image && isSafeImageUrl(image) ? image : null };
    } catch {
      return { imageUrl: null };
    }
  });
