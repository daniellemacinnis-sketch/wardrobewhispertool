import { useState, type ReactNode } from 'react';
import { Copy, Check, Bookmark } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export function InspirationDetails({ title, url, notes, image, children, label = 'View inspiration', variant = 'outline' }: {
  title: string; url: string; notes?: string; image?: string; children?: ReactNode; label?: string; variant?: 'outline' | 'ghost';
}) {
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  return <Dialog onOpenChange={() => { setCopied(false); setError(''); }}>
    <DialogTrigger asChild><Button variant={variant}><Bookmark className="h-4 w-4" />{label}</Button></DialogTrigger>
    <DialogContent className="max-h-[85vh] overflow-y-auto">
      <DialogHeader><DialogTitle className="pr-6 font-serif text-2xl">{title}</DialogTitle>
        <DialogDescription>{url ? `Saved inspiration · ${new URL(url).hostname}` : 'Your uploaded photo'}</DialogDescription></DialogHeader>
      {image && <div className="overflow-hidden rounded-lg bg-muted"><img src={image} alt={`Saved photo for ${title}`} loading="lazy" referrerPolicy="no-referrer" className="max-h-[46vh] w-full object-contain" /></div>}
      {notes && <p className="whitespace-pre-wrap break-words text-sm">{notes}</p>}
      {children}
      {url && <>
      <p className="text-sm text-muted-foreground">The source website cannot be displayed here. No live pins, products or prices are loaded.</p>
      <Input aria-label="Inspiration source link" value={url} readOnly />
      <Button variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(url); setCopied(true); } catch { setError('Select and copy the source link above.'); } }}>
        {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Link copied' : 'Copy source link'}
      </Button>
      </>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </DialogContent>
  </Dialog>;
}