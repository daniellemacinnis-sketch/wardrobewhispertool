import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SiteFooter } from '@/components/wardrobe/SiteFooter';

export const Route = createFileRoute('/reset-password')({ head: () => ({ meta: [
  { title: 'Reset password: Wardrobe Whisper' }, { name: 'description', content: 'Securely choose a new password for your Wardrobe Whisper account.' },
  { property: 'og:title', content: 'Reset password: Wardrobe Whisper' }, { property: 'og:description', content: 'Recover access to your personal wardrobe.' },
  { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
] }), component: ResetPassword });

function ResetPassword() {
  const { recovery } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password !== confirm) { setMessage('Passwords do not match.'); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) setMessage(error.message); else { setDone(true); setMessage('Your password has been updated.'); }
  };
  return <div className="min-h-screen bg-background"><main className="mx-auto max-w-md px-6 py-20"><h1 className="font-serif text-3xl">New password</h1>
    {!recovery ? <p className="mt-6 text-sm">Open the password reset link from your email to continue.</p> : done ? <p className="mt-6">{message}</p> : <form onSubmit={submit} className="mt-6 space-y-4">
      <Label htmlFor="new-password">New password</Label><Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(e) => setPassword(e.target.value)} />
      <Label htmlFor="confirm-password">Confirm password</Label><Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      {message && <p role="alert" className="text-sm text-destructive">{message}</p>}<Button disabled={busy} type="submit">Save password</Button>
    </form>}<Button asChild variant="link" className="mt-6"><Link to="/auth">Back to sign in</Link></Button></main><SiteFooter /></div>;
}