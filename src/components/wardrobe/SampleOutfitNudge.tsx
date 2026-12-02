import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth';
import { isSampleSelection } from '@/lib/wardrobe/sample';
import { Button } from '@/components/ui/button';

const NUDGE_KEY = 'ww:founding-tester-nudge-seen:v1';

export function SampleOutfitNudge({ itemIds }: { itemIds: readonly string[] }) {
  const { user, loading } = useAuth();
  const [show, setShow] = useState(false);
  const signature = [...itemIds].sort().join('|');

  useEffect(() => {
    if (loading || user || !isSampleSelection(true, itemIds)) return;
    try {
      if (window.sessionStorage.getItem(NUDGE_KEY)) return;
      window.sessionStorage.setItem(NUDGE_KEY, '1');
    } catch {
      // If session storage is unavailable, show the invitation once per mounted outfit.
    }
    setShow(true);
  }, [loading, user, signature, itemIds]);

  if (!show) return null;
  return <aside className="rounded-xl border border-secondary bg-secondary/30 p-4 text-sm">
    <p className="leading-relaxed text-secondary-foreground">Like this? Build yours from your own clothes. We&apos;re inviting 50 founding testers before January.</p>
    <Button asChild size="sm" className="mt-3"><Link to="/auth" search={{ mode: 'signup' }}>Become a founding tester</Link></Button>
  </aside>;
}
