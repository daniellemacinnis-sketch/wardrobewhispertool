import { useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { accountRead, accountWrite } from '@/lib/wardrobe/account-store';
import { STARTER_PROMPTED_KEY, nextStarterPrompt } from '@/lib/wardrobe/starter';
import type { Outfit, WardrobeItem } from '@/lib/wardrobe/types';

/** Asks once per starter piece, the first time it turns up in a suggested outfit, whether she would like to add her photo. */
export function StarterPhotoPrompt({ outfit, itemsById }: { outfit: Outfit; itemsById: Record<string, WardrobeItem> }) {
  const shown = useRef<{ outfitId: string; piece: WardrobeItem | null } | null>(null);
  const [piece, setPiece] = useState<WardrobeItem | null>(null);

  useEffect(() => {
    if (shown.current?.outfitId !== outfit.id) {
      const prompted = accountRead<string[]>(STARTER_PROMPTED_KEY, []);
      const next = nextStarterPrompt(outfit.itemIds, itemsById, prompted);
      shown.current = { outfitId: outfit.id, piece: next };
      if (next) { try { accountWrite(STARTER_PROMPTED_KEY, [...prompted, next.id]); } catch { /* Asked again another time if it could not be saved. */ } }
    }
    setPiece(shown.current.piece);
    // Only a new suggestion should ask again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outfit.id]);

  if (!piece) return null;
  return (
    <aside aria-label="Starter piece" className="rounded-xl border border-border bg-card p-4 text-sm">
      <p className="leading-relaxed"><span className="font-medium">{piece.name}.</span> Is this yours? Add a photo so I can match it properly.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button asChild size="sm"><Link to="/wardrobe" search={{ replace: piece.id }}>Add photo</Link></Button>
        <Button size="sm" variant="ghost" onClick={() => setPiece(null)}>Not now</Button>
      </div>
    </aside>
  );
}
