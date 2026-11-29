import { useRef, useState } from 'react';
import { Download, Share2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { GarmentVisual } from './GarmentVisual';
import type { WardrobeItem } from '@/lib/wardrobe/types';
import { createWardrobeBoard, downloadBlob, exportSelection } from '@/lib/wardrobe/export';
import { PublicShare } from './PublicShare';

export function WardrobeExport({ items }: { items: WardrobeItem[] }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [image, setImage] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const board = useRef<HTMLDivElement>(null);
  const picks = exportSelection(items, selected);
  const choose = (ids: string[]) => { setSelected(ids); setImage(null); setError(''); };
  const prepare = async () => {
    if (!board.current || !picks.length) return;
    setBusy(true); setError('');
    try { setImage(await createWardrobeBoard(picks, board.current)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Export failed. Please try again.'); }
    finally { setBusy(false); }
  };
  const share = async () => {
    if (!image) return;
    const file = new File([image], 'my-wardrobe.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'My wardrobe · Wardrobe Whisper' }); }
      catch (e) { if (!(e instanceof DOMException && e.name === 'AbortError')) setError('Sharing is unavailable. Download the image instead.'); }
    } else downloadBlob(image, 'my-wardrobe.png');
  };
  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (value) choose(items.map((item) => item.id)); }}>
    <DialogTrigger asChild><Button variant="outline" disabled={!items.length}><Share2 className="h-4 w-4" /> Export & share</Button></DialogTrigger>
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
      <DialogHeader><DialogTitle className="font-serif text-2xl">Share your wardrobe</DialogTitle></DialogHeader>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="sm" disabled={busy} onClick={() => choose(items.map((item) => item.id))}>All pieces</Button>
        <Button variant="outline" size="sm" disabled={busy} onClick={() => choose(items.filter((item) => item.favorite).map((item) => item.id))}>Favourites</Button>
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => choose([])}>Clear</Button>
        <span className="text-sm text-muted-foreground">{picks.length} selected</span>
      </div>
      <div className="grid max-h-60 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
        {items.map((item) => <label key={item.id} className="flex items-center gap-2 rounded-md border border-border p-2 text-sm">
          <Checkbox disabled={busy} checked={selected.includes(item.id)} onCheckedChange={(checked) => choose(checked ? [...selected, item.id] : selected.filter((id) => id !== item.id))} />
          <span className="min-w-0 break-words">{item.name}</span>
        </label>)}
      </div>
      <div ref={board} className="grid grid-cols-3 gap-3">
        {picks.map((item) => <div key={item.id} data-export-piece><GarmentVisual item={item} /><p className="mt-1 text-xs">{item.name}</p></div>)}
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-2">
        {!image ? <Button disabled={!picks.length || busy} onClick={prepare}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Share2 className="h-4 w-4" />}{busy ? 'Preparing…' : 'Prepare image'}</Button> : <>
          <Button onClick={() => downloadBlob(image, 'my-wardrobe.png')}><Download className="h-4 w-4" />Download image</Button>
          <Button variant="outline" onClick={share}><Share2 className="h-4 w-4" />Share image</Button>
        </>}
      </div>
      <PublicShare items={picks} />
    </DialogContent>
  </Dialog>;
}