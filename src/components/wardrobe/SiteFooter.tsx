import { Link } from '@tanstack/react-router';
import { cn } from '@/lib/utils';
import { useFeedback } from './Feedback';

export function SiteFooter({ className, showBrand = true }: { className?: string; showBrand?: boolean }) {
  const { openFeedback } = useFeedback();
  return <footer className={cn('border-t border-border px-4 py-6 text-xs text-muted-foreground sm:px-6', className)}>
    <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
      {showBrand ? <span>Wardrobe Whisper</span> : <span />}
      <nav aria-label="Footer" className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={openFeedback} className="underline underline-offset-4 hover:text-foreground">Give feedback</button>
        <Link to="/founding-testers" className="underline underline-offset-4 hover:text-foreground">Founding testers</Link>
        <Link to="/support" className="underline underline-offset-4 hover:text-foreground">Support</Link>
        <Link to="/privacy" className="underline underline-offset-4 hover:text-foreground">Privacy</Link>
      </nav>
    </div>
  </footer>;
}
