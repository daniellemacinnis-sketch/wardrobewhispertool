import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouterState } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { useAuth } from '@/lib/auth';
import { accountRead, accountWrite, useAccountState } from '@/lib/wardrobe/account-store';
import { FEEDBACK_AUTO_PROMPT_KEY, feedbackInputSchema, shouldPromptFeedback, type FeedbackInput } from '@/lib/wardrobe/feedback';
import { getMyFeedbackStatus, submitAnonymousFeedback, submitMemberFeedback } from '@/lib/wardrobe/feedback.functions';
import { readFirstLandingAttribution } from '@/lib/wardrobe/signup';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const FeedbackContext = createContext<{ openFeedback: () => void; hasSubmitted: boolean }>({
  openFeedback: () => {},
  hasSubmitted: false,
});

export const useFeedback = () => useContext(FeedbackContext);

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const account = useAccountState();
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [formPage, setFormPage] = useState('/');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const openFeedback = useCallback(() => {
    setFormPage(pathnameRef.current);
    setFormKey((value) => value + 1);
    setOpen(true);
  }, []);

  useEffect(() => {
    if (!user) {
      setHasSubmitted(false);
      return;
    }
    if (!account.ready) return;
    let live = true;
    void getMyFeedbackStatus().then((status) => {
      if (!live) return;
      setHasSubmitted(status.hasSubmitted);
      const alreadyPrompted = accountRead(FEEDBACK_AUTO_PROMPT_KEY, false);
      if (shouldPromptFeedback(status.activityDays, alreadyPrompted, status.hasSubmitted)) {
        accountWrite(FEEDBACK_AUTO_PROMPT_KEY, true);
        setFormPage(pathnameRef.current);
        setFormKey((value) => value + 1);
        setOpen(true);
      }
    }).catch(() => {
      // Feedback status never prevents someone using their wardrobe.
    });
    return () => { live = false; };
  }, [user, account.ready]);

  return <FeedbackContext.Provider value={{ openFeedback, hasSubmitted }}>
    {children}
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-h-[92vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Give feedback</DialogTitle>
          <DialogDescription>Three quick questions. Your answers help shape Wardrobe Whisper.</DialogDescription>
        </DialogHeader>
        {open && <FeedbackForm
          key={formKey}
          pagePath={formPage}
          signedIn={!!user}
          onSubmitted={() => setHasSubmitted(true)}
          onClose={() => setOpen(false)}
        />}
      </DialogContent>
    </Dialog>
  </FeedbackContext.Provider>;
}

function FeedbackForm({ pagePath, signedIn, onSubmitted, onClose }: {
  pagePath: string;
  signedIn: boolean;
  onSubmitted: () => void;
  onClose: () => void;
}) {
  const submitAnonymous = useServerFn(submitAnonymousFeedback);
  const submitMember = useServerFn(submitMemberFeedback);
  const [hopedFor, setHopedFor] = useState('');
  const [annoyance, setAnnoyance] = useState('');
  const [recommendation, setRecommendation] = useState<number | ''>('');
  const [quoteWithFirstName, setQuoteWithFirstName] = useState(false);
  const [foundingTester, setFoundingTester] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const input = {
      hopedFor,
      annoyance,
      recommendation: recommendation === '' ? Number.NaN : recommendation,
      quoteWithFirstName,
      foundingTester,
      pagePath,
      utmSource: readFirstLandingAttribution().utm_source,
    };
    const parsed = feedbackInputSchema.safeParse(input);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please check your answers.');
      return;
    }
    setBusy(true);
    try {
      const call = signedIn ? submitMember : submitAnonymous;
      await call({ data: parsed.data satisfies FeedbackInput });
      setSaved(true);
      onSubmitted();
    } catch {
      setError('Your feedback could not be saved. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (saved) return <div className="py-4 text-center">
    <p className="font-serif text-2xl">Thank you for telling us.</p>
    <p className="mt-2 text-sm text-muted-foreground">Your feedback has been saved.</p>
    <Button className="mt-6" onClick={onClose}>Done</Button>
  </div>;

  return <form onSubmit={submit} className="space-y-5">
    <div className="space-y-2">
      <Label htmlFor="feedback-hoped-for">What did you hope Wardrobe Whisper would do for you?</Label>
      <Textarea id="feedback-hoped-for" value={hopedFor} onChange={(event) => setHopedFor(event.target.value)} maxLength={2000} rows={3} required />
    </div>
    <div className="space-y-2">
      <Label htmlFor="feedback-annoyance">What annoyed you or stopped you? One thing is plenty.</Label>
      <Textarea id="feedback-annoyance" value={annoyance} onChange={(event) => setAnnoyance(event.target.value)} maxLength={2000} rows={3} required />
    </div>
    <div className="space-y-2">
      <Label htmlFor="feedback-recommendation">How likely are you to recommend it to a friend?</Label>
      <Select value={recommendation === '' ? '' : String(recommendation)} onValueChange={(value) => setRecommendation(Number(value))}>
        <SelectTrigger id="feedback-recommendation" aria-label="Recommendation score from 0 to 10"><SelectValue placeholder="Choose a score from 0 to 10" /></SelectTrigger>
        <SelectContent>{Array.from({ length: 11 }, (_, score) => <SelectItem key={score} value={String(score)}>{score}{score === 0 ? ', not at all likely' : score === 10 ? ', extremely likely' : ''}</SelectItem>)}</SelectContent>
      </Select>
    </div>
    <div className="space-y-3">
      <label htmlFor="feedback-quote" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
        <Checkbox id="feedback-quote" checked={quoteWithFirstName} onCheckedChange={(checked) => setQuoteWithFirstName(checked === true)} />
        <span>You can quote me, with my first name</span>
      </label>
      <label htmlFor="feedback-founder" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
        <Checkbox id="feedback-founder" checked={foundingTester} onCheckedChange={(checked) => setFoundingTester(checked === true)} />
        <span>Name me on the Founding testers page</span>
      </label>
    </div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex justify-end gap-2">
      <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>Not now</Button>
      <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Send feedback'}</Button>
    </div>
  </form>;
}
