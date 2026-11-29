import { useEffect, useState } from 'react';
import { syncBrevo } from '@/lib/wardrobe/brevo.functions';
import { useAuth } from '@/lib/auth';
import { HOW_HEARD_OPTIONS, needsWelcomeQuestions, saveWelcomeAnswers } from '@/lib/wardrobe/signup';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export function WelcomeQuestions() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [howHeard, setHowHeard] = useState('');
  const [emailConsent, setEmailConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    setOpen(false);
    if (!user) return;
    // Give a pending answer from the sign-up page a moment to save first.
    const timer = setTimeout(() => {
      void needsWelcomeQuestions(user.id, user.app_metadata?.provider as string | undefined).then((needed) => { if (live) setOpen(needed); });
    }, 1500);
    return () => { live = false; clearTimeout(timer); };
  }, [user]);

  const save = async (answer: boolean) => {
    if (!user) return;
    setBusy(true); setError('');
    try {
      await saveWelcomeAnswers(user.id, answer ? howHeard : '', answer ? emailConsent : false);
      setOpen(false);
      void syncBrevo({ data: {} }).catch(() => {});
    } catch {
      setError('Your answers could not be saved. Please try again.');
    } finally { setBusy(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !busy) void save(false); }}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Welcome to Wardrobe Whisper</DialogTitle>
          <DialogDescription>Two quick questions before you start. Both are optional.</DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="welcome-how-heard">How did you hear about Wardrobe Whisper? <span className="font-normal text-muted-foreground">(optional)</span></Label>
            <Select value={howHeard} onValueChange={setHowHeard}>
              <SelectTrigger id="welcome-how-heard"><SelectValue placeholder="Choose an answer" /></SelectTrigger>
              <SelectContent>{HOW_HEARD_OPTIONS.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <label htmlFor="welcome-email-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
            <Checkbox id="welcome-email-consent" checked={emailConsent} onCheckedChange={(checked) => setEmailConsent(checked === true)} />
            <span>Send me Wardrobe Whisper tips and new features. You can unsubscribe any time.</span>
          </label>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button variant="ghost" disabled={busy} onClick={() => void save(false)}>Skip</Button>
            <Button disabled={busy} onClick={() => void save(true)}>Continue</Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
