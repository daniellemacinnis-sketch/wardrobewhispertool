import { Link } from '@tanstack/react-router';
import { Check, Circle } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { accountRead, useAccountState } from '@/lib/wardrobe/account-store';
import { FIRST_OUTFIT_KEY, FIRST_WIN_STARTED_KEY, firstWinComplete, firstWinSteps } from '@/lib/wardrobe/first-win';
import { useHistory } from '@/lib/wardrobe/store';
import { useFeedback } from './Feedback';
import { Button } from '@/components/ui/button';

export function FirstWinChecklist({ itemCount }: { itemCount: number }) {
  const { user } = useAuth();
  const account = useAccountState();
  const { saved, worn } = useHistory();
  const { hasSubmitted, openFeedback } = useFeedback();
  if (!user || !account.ready || !accountRead(FIRST_WIN_STARTED_KEY, false)) return null;
  const progress = {
    itemCount,
    hasOutfit: accountRead(FIRST_OUTFIT_KEY, false) || saved.length > 0 || worn.length > 0,
    hasFeedback: hasSubmitted,
  };
  if (firstWinComplete(progress)) return null;
  const steps = firstWinSteps(progress);
  return <section className="mt-6 rounded-xl border border-border bg-card p-5" aria-labelledby="first-win-title">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 id="first-win-title" className="font-serif text-2xl">Your first win</h2>
      <span className="text-xs text-muted-foreground">{steps.filter((step) => step.done).length} of 3 done</span>
    </div>
    <ul className="mt-4 grid gap-3 sm:grid-cols-3">
      {steps.map((step) => <li key={step.label} className="flex items-center gap-2 text-sm">
        {step.done ? <span className="grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /></span> : <Circle className="h-5 w-5 text-muted-foreground" />}
        <span className={step.done ? 'text-muted-foreground line-through' : ''}>{step.label}</span>
      </li>)}
    </ul>
    <div className="mt-4 flex flex-wrap gap-2">
      {itemCount < 5 && <Button asChild size="sm" variant="outline"><Link to="/wardrobe">Add your clothes</Link></Button>}
      {!hasSubmitted && <Button size="sm" variant="ghost" onClick={openFeedback}>Tell us one thing</Button>}
    </div>
  </section>;
}
