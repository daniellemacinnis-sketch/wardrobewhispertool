import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { accountRead, accountWrite, flushAccount, initializeAccount, refreshAccountPhotos, useAccountState } from '@/lib/wardrobe/account-store';
import { FIRST_WIN_STARTED_KEY } from '@/lib/wardrobe/first-win';
import { deleteMyAccount, recordAccountActivity } from '@/lib/wardrobe/account.functions';
import { syncBrevo } from '@/lib/wardrobe/brevo.functions';
import { captureFirstLandingAttribution, completePendingSocialSignup } from '@/lib/wardrobe/signup';

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  recovery: boolean;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({ user: null, loading: true, recovery: false, signOut: async () => {}, deleteAccount: async () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const account = useAccountState();
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    captureFirstLandingAttribution();
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery');
    let live = true;
    let sequence = 0;
    const refresh = async () => {
      const request = ++sequence;
      const { data } = await supabase.auth.getUser();
      if (!live || request !== sequence) return;
      setUser(data.user); setLoading(false);
      await initializeAccount(data.user?.id ?? null);
      if (!live || !data.user || request !== sequence) return;
      const items = accountRead<unknown[]>('ww:items:v1', []);
      if (!accountRead(FIRST_WIN_STARTED_KEY, false) && items.length === 0) accountWrite(FIRST_WIN_STARTED_KEY, true);
      const today = new Date().toISOString().slice(0, 10);
      const activityKey = `ww:activity:${data.user.id}`;
      if (window.localStorage.getItem(activityKey) !== today) {
        try {
          await recordAccountActivity();
          window.localStorage.setItem(activityKey, today);
        } catch {
          // A failed activity ping must never prevent access to the wardrobe.
        }
      }
      await completePendingSocialSignup(data.user.id);
      try { await syncBrevo({ data: {} }); } catch { /* Brevo problems never block access. */ }
    };
    void refresh();
    const { data: subscription } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') { setRecovery(true); setTimeout(() => { if (live) void refresh(); }, 0); return; }
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      setTimeout(() => { if (live) void refresh(); }, 0);
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    return () => { live = false; subscription.subscription.unsubscribe(); };
  }, [queryClient, router]);
  useEffect(() => {
    const interval = setInterval(() => { void refreshAccountPhotos().catch(() => {}); }, 45 * 60 * 1000);
    const beforeUnload = (event: BeforeUnloadEvent) => { if (account.userId && (account.saving || account.error)) { event.preventDefault(); } };
    window.addEventListener('beforeunload', beforeUnload);
    return () => { clearInterval(interval); window.removeEventListener('beforeunload', beforeUnload); };
  }, [account.userId, account.saving, account.error]);
  const signOut = async () => {
    await flushAccount();
    await queryClient.cancelQueries();
    queryClient.clear();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setUser(null);
    await initializeAccount(null);
    await router.navigate({ to: '/auth', replace: true });
  };
  const deleteAccount = async () => {
    await flushAccount();
    await deleteMyAccount();
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut({ scope: 'local' }).catch(() => {});
    setUser(null);
    setRecovery(false);
    await initializeAccount(null);
    await router.navigate({ to: '/auth', replace: true });
  };
  return <AuthContext.Provider value={{ user, loading, recovery, signOut, deleteAccount }}>{children}</AuthContext.Provider>;
}
