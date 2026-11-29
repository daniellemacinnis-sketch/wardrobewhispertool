import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { flushAccount, initializeAccount, refreshAccountPhotos, useAccountState } from '@/lib/wardrobe/account-store';

const AuthContext = createContext<{ user: User | null; loading: boolean; recovery: boolean; signOut: () => Promise<void> }>({ user: null, loading: true, recovery: false, signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recovery, setRecovery] = useState(false);
  const account = useAccountState();
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
    setRecovery(new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery');
    let live = true;
    let sequence = 0;
    const refresh = async () => {
      const request = ++sequence;
      const { data } = await supabase.auth.getUser();
      if (!live || request !== sequence) return;
      setUser(data.user); setLoading(false);
      await initializeAccount(data.user?.id ?? null);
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
  return <AuthContext.Provider value={{ user, loading, recovery, signOut }}>{children}</AuthContext.Provider>;
}