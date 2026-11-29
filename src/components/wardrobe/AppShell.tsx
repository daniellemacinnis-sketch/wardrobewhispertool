import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Shirt, LayoutGrid, Sun, LineChart, Settings, Layers, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { initializeAccount, retryAccountSave, useAccountState } from "@/lib/wardrobe/account-store";
import { BrandByline } from "./BrandByline";
import { SampleBanner, SampleScope } from "./SampleLabels";

const NAV = [
  { to: "/", label: "Today", icon: Sun },
  { to: "/wardrobe", label: "Wardrobe", icon: Shirt },
  { to: "/capsules", label: "Capsules", icon: Layers },
  { to: "/looks", label: "Looks", icon: LayoutGrid },
  { to: "/insights", label: "Insights", icon: LineChart },
  { to: "/tools", label: "Tools", icon: Wrench },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { user, loading } = useAuth();
  const account = useAccountState();
  return (
    <SampleScope><div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Link to="/" aria-label="Wardrobe Whisper home" className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-soft">
              <Shirt className="h-4 w-4" />
            </Link>
            <div className="leading-tight">
              <Link to="/" className="block font-serif text-lg font-semibold">Wardrobe Whisper</Link>
              <BrandByline />
            </div>
          </div>
          <nav className="hidden items-center gap-1 xl:flex">
            {NAV.map((n) => {
              const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
          <Button variant="outline" size="sm" asChild><Link to={user ? '/settings' : '/auth'}>{loading ? 'Loading…' : user ? 'My account' : 'Sign in'}</Link></Button>
        </div>
      </header>
      <SampleBanner />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6 sm:pt-10">
        {user && <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground" role="status">
          {account.error ? <><span className="text-destructive">{account.error}</span><Button size="sm" variant="outline" onClick={() => { void (account.ready ? retryAccountSave() : initializeAccount(user.id)).catch(() => {}); }}>Retry</Button></> : !account.ready ? 'Loading your wardrobe…' : account.saving ? 'Saving to your account…' : 'Saved to your account'}
        </div>}
        {account.ready ? children : <p className="py-8 text-sm text-muted-foreground">Loading wardrobe…</p>}
      </main>

      <footer className="mx-auto mb-20 flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-6 text-xs text-muted-foreground sm:px-6 xl:mb-0">
        <span>Wardrobe Whisper</span>
        <Link to="/privacy" className="underline underline-offset-4 hover:text-foreground">Privacy</Link>
      </footer>

      {/* mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/95 backdrop-blur-md xl:hidden">
        <div className="mx-auto grid max-w-6xl grid-cols-6">
          {NAV.map((n) => {
            const active = n.to === "/" ? pathname === "/" : pathname.startsWith(n.to);
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                  active ? "text-foreground" : "text-muted-foreground",
                )}
              >
                <Icon className={cn("h-5 w-5", active && "text-primary")} strokeWidth={active ? 2.2 : 1.6} />
                {n.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div></SampleScope>
  );
}
