import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { useServerFn } from '@tanstack/react-start';
import { supabase } from '@/integrations/supabase/client';
import { Checkbox } from '@/components/ui/checkbox';
import { syncBrevo } from '@/lib/wardrobe/brevo.functions';

export function EmailTipsSetting({ userId }: { userId: string }) {
  const [consent, setConsent] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const sync = useServerFn(syncBrevo);
  useEffect(() => {
    let live = true;
    void supabase.from('profiles').select('email_consent').eq('id', userId).maybeSingle().then(({ data }) => { if (live) setConsent(data?.email_consent ?? false); });
    return () => { live = false; };
  }, [userId]);
  const change = async (next: boolean) => {
    setBusy(true);
    const previous = consent;
    setConsent(next);
    try { await sync({ data: { emailConsent: next } }); toast.success(next ? 'You will get Wardrobe Whisper tips.' : 'You will no longer get Wardrobe Whisper tips.'); }
    catch { setConsent(previous); toast.error('Your email preference could not be saved. Please try again.'); }
    finally { setBusy(false); }
  };
  return <label htmlFor="settings-email-consent" className="flex max-w-md cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
    <Checkbox id="settings-email-consent" checked={consent ?? false} disabled={busy || consent === null} onCheckedChange={(checked) => void change(checked === true)} />
    <span>Send me Wardrobe Whisper tips and new features. You can unsubscribe any time.</span>
  </label>;
}
