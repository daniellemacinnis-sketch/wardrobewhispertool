import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import { flushAccount, initializeAccount } from '@/lib/wardrobe/account-store';

const AuthContext = createContext<{ user: User | null; loading: boolean; signOut: () => Promise<void> }>({ user: null, loading: true, signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();
  const router = useRouter();
  useEffect(() => {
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
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      setTimeout(() => { if (live) void refresh(); }, 0);
      void router.invalidate();
      if (event !== 'SIGNED_OUT') void queryClient.invalidateQueries();
    });
    return () => { live = false; subscription.subscription.unsubscribe(); };
  }, [queryClient, router]);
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
  return <AuthContext.Provider value={{ user, loading, signOut }}>{children}</AuthContext.Provider>;
}