import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Shirt, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { BrandByline } from './BrandByline';

export function ShowcaseShell({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-background">
    <header className="border-b border-border"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5">
      <div><Link to="/showcase" search={{ page: 0 }} className="flex items-center gap-2 font-serif text-xl"><Shirt className="h-5 w-5" />Wardrobe Whisper</Link><div className="ml-7 mt-1"><BrandByline /></div></div>
      <nav className="flex flex-wrap gap-2"><Button asChild variant="secondary"><Link to="/quiz">Find my style</Link></Button><Button asChild variant="outline"><Link to="/tools"><ArrowLeft className="h-4 w-4" />My styling desk</Link></Button></nav>
    </div></header>
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6"><p className="text-xs uppercase text-muted-foreground">What should I wear today?</p>{children}</main>
    <footer className="mx-auto flex max-w-6xl justify-end border-t border-border px-4 py-6 text-xs text-muted-foreground sm:px-6"><Link to="/privacy" className="underline underline-offset-4">Privacy</Link></footer>
  </div>;
}
