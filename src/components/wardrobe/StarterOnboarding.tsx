import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { accountRead, accountWrite, useAccountState } from '@/lib/wardrobe/account-store';
import { STARTER_ONBOARDING_KEY } from '@/lib/wardrobe/starter';
import { useWardrobe } from '@/lib/wardrobe/store';
import { StarterPicker } from './StarterPicker';

/**
 * The optional first step: shown once to a new account with an empty wardrobe,
 * and to a visitor who chose "Continue without an account".
 */
export function StarterOnboarding() {
  const account = useAccountState();
  const { items, ready, addItems } = useWardrobe();
  const [closed, setClosed] = useState(false);
  if (!ready || !account.ready || closed) return null;
  const state = accountRead<string | null>(STARTER_ONBOARDING_KEY, null);
  const offered = account.userId ? state !== 'done' && items.length === 0 : state === 'pending';
  if (!offered) return null;
  const finish = () => { setClosed(true); try { accountWrite(STARTER_ONBOARDING_KEY, 'done'); } catch { /* Shown again next visit if it could not be saved. */ } };

  return (
    <section aria-labelledby="starter-onboarding-title" className="mb-8 rounded-2xl border border-secondary bg-secondary/20 p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">Optional first step</div>
          <h2 id="starter-onboarding-title" className="mt-1 font-serif text-2xl sm:text-3xl">Start with the basics</h2>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">Tick the pieces you own and fill your wardrobe in a minute. You can swap any of them for your own photo later.</p>
        </div>
        <Button variant="outline" onClick={finish}>Skip, I&apos;ll add my own</Button>
      </div>
      <div className="mt-5">
        <StarterPicker
          items={items}
          footerClassName="bottom-16 xl:bottom-0"
          onAdd={(added) => {
            try { addItems(added); } catch { toast('Your basics could not be saved. Please try again.'); return; }
            finish();
            toast(`Added ${added.length} ${added.length === 1 ? 'piece' : 'pieces'} to your wardrobe.`);
          }}
        />
      </div>
    </section>
  );
}
