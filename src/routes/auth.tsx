import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Shirt, Loader2 } from 'lucide-react';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { lovable } from '@/integrations/lovable';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BrandByline } from '@/components/wardrobe/BrandByline';
import { SiteFooter } from '@/components/wardrobe/SiteFooter';
import { STARTER_ONBOARDING_KEY } from '@/lib/wardrobe/starter';
import { createSignupMetadata, HOW_HEARD_OPTIONS, savePendingSocialSignup } from '@/lib/wardrobe/signup';

export const Route = createFileRoute('/auth')({
  validateSearch: (search): { mode?: 'signup' } => search['mode'] === 'signup' ? { mode: 'signup' } : {},
  head: () => ({ meta: [
    { title: 'Your account: Wardrobe Whisper' },
    { name: 'description', content: 'Sign in to keep your wardrobe, favourite looks and styling preferences with you.' },
    { property: 'og:title', content: 'Your account: Wardrobe Whisper' },
    { property: 'og:description', content: 'Your wardrobe, saved privately and ready wherever you are.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary' },
  ] }), component: AuthPage,
});

// Offers the optional Starter basics step once to a visitor who carries on without an account.
function offerStarterBasics() {
  try { if (!window.localStorage.getItem(STARTER_ONBOARDING_KEY)) window.localStorage.setItem(STARTER_ONBOARDING_KEY, JSON.stringify('pending')); } catch { /* Storage is unavailable, so the Add basics button is the way in. */ }
}

function AuthPage() {
  const { user, loading } = useAuth();
  const { mode: requestedMode } = Route.useSearch();
  const navigate = useNavigate();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(requestedMode === 'signup' ? 'signup' : 'signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [howHeard, setHowHeard] = useState('');
  const [emailConsent, setEmailConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => { if (!loading && user) void navigate({ to: '/wardrobe', replace: true }); }, [loading, user, navigate]);
  useEffect(() => { if (requestedMode === 'signup') setMode('signup'); }, [requestedMode]);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      if (mode === 'forgot') {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setMessage('Check your email for a password reset link.');
      } else if (mode === 'signup') {
        const result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin, data: { display_name: name.trim(), ...createSignupMetadata(howHeard, emailConsent) } } });
        if (result.error) throw result.error;
        if (!result.data.session) setMessage('Check your email to confirm your account, then sign in.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
      }
    } catch (e) { setError(e instanceof Error ? e.message : 'Sign in failed. Please try again.'); }
    finally { setBusy(false); }
  };
  const social = async (provider: 'google' | 'lovable') => {
    setBusy(true); setError('');
    try {
      if (mode === 'signup') savePendingSocialSignup(howHeard, emailConsent);
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}/auth` });
      if (result.error) throw result.error;
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not sign in.'); }
    finally { setBusy(false); }
  };
  const switchMode = (next: typeof mode) => { setMode(next); setMessage(''); setError(''); };
  return <div className="min-h-screen bg-background"><main className="mx-auto min-h-screen max-w-md px-6 py-12 sm:py-20">
    <div>
      <Link to="/" className="flex items-center gap-3 font-serif text-2xl"><Shirt className="h-7 w-7" />Wardrobe Whisper</Link>
      <div className="ml-10 mt-1"><BrandByline /></div>
    </div>
    <h1 className="mt-12 font-serif text-3xl">{mode === 'signup' ? 'Make it yours' : mode === 'forgot' ? 'Reset your password' : 'Welcome back'}</h1>
    <p className="mt-3 text-sm text-muted-foreground">Your wardrobe. Your favourites. Your next great look.</p>
    {mode !== 'forgot' && <div className="mt-8 space-y-3">
      <Button variant="outline" className="google-sign-in w-full" disabled={busy} onClick={() => social('google')}>
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-[18px] w-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
        Continue with Google
      </Button>
      <Button variant="outline" className="w-full" disabled={busy} onClick={() => social('lovable')}><LovableMark />Continue with Lovable</Button>
      <div className="py-2 text-center text-xs text-muted-foreground">or with email</div>
    </div>}
    <form className="mt-5 space-y-4" onSubmit={submit}>
      {mode === 'signup' && <div className="space-y-2"><Label htmlFor="name">Display name</Label><Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required /></div>}
      <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
      {mode !== 'forgot' && <div className="space-y-2"><Label htmlFor="password">Password</Label><Input id="password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required /></div>}
      {mode === 'signup' && <>
        <div className="space-y-2">
          <Label htmlFor="how-heard">How did you hear about Wardrobe Whisper? <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <Select value={howHeard} onValueChange={setHowHeard}>
            <SelectTrigger id="how-heard"><SelectValue placeholder="Choose an answer" /></SelectTrigger>
            <SelectContent>{HOW_HEARD_OPTIONS.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <label htmlFor="email-consent" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <Checkbox id="email-consent" checked={emailConsent} onCheckedChange={(checked) => setEmailConsent(checked === true)} />
          <span>Send me Wardrobe Whisper tips and new features. You can unsubscribe any time.</span>
        </label>
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {message && <p role="status" className="text-sm text-accent-foreground">{message}</p>}
      <Button className="w-full" disabled={busy || loading} type="submit">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'}</Button>
    </form>
    <div className="mt-4 flex flex-wrap justify-between gap-2">
      <Button variant="link" onClick={() => switchMode(mode === 'signin' ? 'signup' : 'signin')}>{mode === 'signin' ? 'Create an account' : 'Back to sign in'}</Button>
      {mode === 'signin' && <Button variant="link" onClick={() => switchMode('forgot')}>Forgot password?</Button>}
    </div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
      <Button variant="ghost" asChild><Link to="/wardrobe" onClick={offerStarterBasics}>Continue without an account</Link></Button>
      <Link to="/privacy" className="px-3 text-xs text-muted-foreground underline underline-offset-4">Privacy</Link>
    </div>
  </main><SiteFooter /></div>;
}
