import { createContext, useContext, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useAuth } from '@/lib/auth';
import { isSampleSelection } from '@/lib/wardrobe/sample';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const SampleContext = createContext(false);

export function SampleScope({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  return <SampleContext.Provider value={!loading && !user}>{children}</SampleContext.Provider>;
}

export function SampleBanner() {
  const signedOut = useContext(SampleContext);
  if (!signedOut) return null;
  return <aside aria-label="Sample wardrobe" className="mx-auto max-w-6xl px-4 pt-3 sm:px-6">
    <div className="flex items-center justify-between gap-3 rounded-xl border border-secondary bg-secondary/40 px-4 py-2">
      <p className="text-sm text-secondary-foreground">This is a sample wardrobe. Sign in to build yours, it takes about 10 minutes.</p>
      <Button asChild size="sm" className="shrink-0"><Link to="/auth">Sign in</Link></Button>
    </div>
  </aside>;
}

export function SampleTag({ itemIds, className }: { itemIds: readonly string[]; className?: string }) {
  const signedOut = useContext(SampleContext);
  if (!isSampleSelection(signedOut, itemIds)) return null;
  return <Badge variant="secondary" className={className}>Sample</Badge>;
}