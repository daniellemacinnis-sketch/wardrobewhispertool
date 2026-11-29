import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { EmailTipsSetting } from './EmailTipsSetting';
import { useAuth } from '@/lib/auth';
import { flushAccount, importDeviceWardrobe, saveDisplayName, useAccountState } from '@/lib/wardrobe/account-store';

export function AccountPanel() {
  const { user, signOut, deleteAccount } = useAuth();
  const account = useAccountState();
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const action = async (run: () => Promise<void>, success: string) => {
    setBusy(true);
    try { await run(); toast.success(success); } catch (e) { toast.error(e instanceof Error ? e.message : 'Please try again.'); }
    finally { setBusy(false); }
  };
  return <section className="border-b border-border pb-6">
    <h2 className="font-serif text-xl">Your account</h2>
    {user ? <div className="mt-4 space-y-4">
      <p className="break-all text-sm text-muted-foreground">{user.email}</p>
      <div className="max-w-sm space-y-2"><Label htmlFor="display-name">Display name</Label><Input id="display-name" value={name ?? account.displayName} onChange={(e) => setName(e.target.value)} maxLength={100} /></div>
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy || !account.ready} onClick={() => action(() => saveDisplayName(name ?? account.displayName), 'Profile saved.')}>Save profile</Button>
        <Button variant="outline" disabled={busy || !account.ready} onClick={() => action(async () => { importDeviceWardrobe(); await flushAccount(); }, 'Device wardrobe added to your account.')}>Import wardrobe from this device</Button>
        <Button variant="ghost" disabled={busy} onClick={() => action(signOut, 'Signed out.')}>Sign out</Button>
      </div>
      <EmailTipsSetting userId={user.id} />
      <div className="rounded-lg border border-destructive/30 p-4">
        <h3 className="text-sm font-medium">Delete your data</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Permanently remove your account, wardrobe, saved outfits, shares and uploaded photos.</p>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="outline" className="mt-3 text-destructive" disabled={busy || !account.ready}><Trash2 className="h-4 w-4" />Delete my account and photos</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your Wardrobe Whisper account?</AlertDialogTitle>
              <AlertDialogDescription>This permanently deletes your account, uploaded photos, wardrobe, saved outfits and published shares. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={busy}>Keep my account</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" disabled={busy} onClick={(event) => { event.preventDefault(); void action(deleteAccount, 'Your account and photos were deleted.'); }}>{busy ? 'Deleting…' : 'Delete everything'}</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div> : <Button asChild className="mt-4"><Link to="/auth">Sign in or create account</Link></Button>}
  </section>;
}
