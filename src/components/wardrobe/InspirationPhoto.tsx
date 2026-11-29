import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';
import { resolveInspirationImage } from '@/lib/wardrobe/inspiration-preview.functions';
import type { InspirationProvider } from '@/lib/wardrobe/inspiration-preview';

// Resolved once per link for the session, including links with no photo.
const resolved = new Map<string, string | null>();
const pending = new Map<string, Promise<string | null>>();

function load(url: string, provider: InspirationProvider) {
  const known = resolved.get(url);
  if (known !== undefined) return Promise.resolve(known);
  const running = pending.get(url);
  if (running) return running;
  const task = resolveInspirationImage({ data: { url, provider } })
    .then((result) => result?.imageUrl ?? null)
    .catch(() => null)
    .then((imageUrl) => {
      resolved.set(url, imageUrl);
      pending.delete(url);
      return imageUrl;
    });
  pending.set(url, task);
  return task;
}

/** The photo already known for this link, if any. */
export function peekPhoto(url: string): string | null {
  return resolved.get(url) ?? null;
}

export function InspirationPhoto({ url, provider, title, onResolved, className = '' }: {
  url: string; provider: InspirationProvider; title: string; onResolved?: (image: string | null) => void; className?: string;
}) {
  const [image, setImage] = useState<string | null>(() => resolved.get(url) ?? null);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(() => !resolved.has(url));

  useEffect(() => {
    let active = true;
    setFailed(false);
    const known = resolved.get(url);
    if (known !== undefined) { setImage(known); setLoading(false); onResolved?.(known); return; }
    setLoading(true);
    void load(url, provider).then((next) => {
      if (!active) return;
      setImage(next);
      setLoading(false);
      onResolved?.(next);
    });
    return () => { active = false; };
  }, [url, provider, onResolved]);

  if (loading) return <div aria-hidden className={`aspect-[4/5] w-full animate-pulse bg-muted ${className}`} />;
  if (image && !failed) {
    return <div className={`aspect-[4/5] w-full overflow-hidden bg-muted ${className}`}>
      <img src={image} alt={`Saved photo for ${title}`} loading="lazy" referrerPolicy="no-referrer" onError={() => setFailed(true)} className="h-full w-full object-cover" />
    </div>;
  }
  return <div aria-hidden className={`flex aspect-[4/5] w-full items-center justify-center bg-muted ${className}`}><ImageOff className="h-7 w-7 text-rose" /></div>;
}
