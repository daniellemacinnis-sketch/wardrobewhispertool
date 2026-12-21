import { createFileRoute, Link } from '@tanstack/react-router';
import { useRef, useState } from 'react';
import { Printer, Download, Trash2, Plus, Loader2, Smartphone } from 'lucide-react';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { OutfitArrangement } from '@/components/wardrobe/OutfitArrangement';
import { SampleTag } from '@/components/wardrobe/SampleLabels';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Toaster } from '@/components/ui/sonner';
import { useToolState, useSavedPalette, type PrintCard } from '@/lib/wardrobe/tools';
import { PALETTE_BYLINE, type Palette } from '@/lib/wardrobe/colour-palette';
import { useWardrobe } from '@/lib/wardrobe/store';
import { APP_ADDRESS, CARD_FOOTER, createA5Pdf, createInstagramStory, createPaletteCardPdf } from '@/lib/wardrobe/print';
import { downloadBlob } from '@/lib/wardrobe/export';
import { pageMeta } from '@/lib/wardrobe/meta';
import type { WardrobeItem } from '@/lib/wardrobe/types';

export const Route = createFileRoute('/cards')({
  head: () => pageMeta('A5 outfit cards', 'Save favourite outfits and wardrobe pieces as full-colour, print-ready A5 PDFs and Instagram Story images.'),
  component: Cards,
});

function Cards() {
  const { items } = useWardrobe();
  const [cards, setCards] = useToolState<PrintCard[]>('ww:print-cards:v1', []);
  const [title, setTitle] = useState('Favourite pieces');
  const [ids, setIds] = useState<string[]>([]);
  return <AppShell><Toaster /><ToolHeader title="A5 outfit cards" subtitle="A collection of looks to keep, carry or pin to the wall." />
    <section className="mb-8 border-y border-border py-6"><h2 className="font-serif text-xl">Make a piece card</h2><Input aria-label="Card title" className="mt-4 max-w-sm" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={70} />
      <div className="mt-4 grid max-h-48 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">{items.filter((item) => item.favorite).map((item) => <label className="flex items-center gap-2 text-sm" key={item.id}><Checkbox checked={ids.includes(item.id)} onCheckedChange={(checked) => setIds(checked ? [...ids, item.id] : ids.filter((id) => id !== item.id))} />{item.name}</label>)}</div>
      {!items.some((item) => item.favorite) && <p className="mt-4 text-sm text-muted-foreground">Favourite a few wardrobe pieces to make a card, or save an outfit board as an A5 card.</p>}
      <Button className="mt-4" disabled={!ids.length || !title.trim()} onClick={() => { setCards([{ id: crypto.randomUUID(), title: title.trim(), itemIds: ids, rationale: '' }, ...cards]); setIds([]); }}><Plus className="h-4 w-4" />Save card</Button>
    </section>
    <div className="grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">{cards.map((card) => <Card key={card.id} card={card} items={items.filter((item) => card.itemIds.includes(item.id))} remove={() => setCards(cards.filter((saved) => saved.id !== card.id))} />)}</div>
    {!cards.length && <p className="py-6 font-serif text-xl">Your card collection is waiting for its first look.</p>}
    <PaletteCardSection />
  </AppShell>;
}

function PaletteCardSection() {
  const { palette } = useSavedPalette();
  return <section className="mt-10 border-t border-border pt-6" aria-labelledby="palette-card-title">
    <h2 id="palette-card-title" className="font-serif text-xl">Colour palette card</h2>
    {palette ? <PaletteCard palette={palette} /> : <p className="mt-3 text-sm text-muted-foreground">Find your colour palette to print it as an A5 card. <Link to="/colour-palette" className="underline underline-offset-4">Take the Colour palette quiz</Link></p>}
  </section>;
}

function PaletteCard({ palette }: { palette: Palette }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const download = async () => {
    setBusy(true); setError('');
    try { downloadBlob(await createPaletteCardPdf(palette), `${palette.name.replace(/\s+/g, '-')}-palette-A5.pdf`); }
    catch (e) { setError(e instanceof Error ? e.message : 'The palette card could not be prepared.'); }
    finally { setBusy(false); }
  };
  return <article className="mt-4 max-w-sm rounded-lg border border-border bg-card p-4">
    <p className="text-xs uppercase text-muted-foreground">My colour palette</p>
    <h3 className="mt-1 font-serif text-2xl">{palette.name}</h3>
    <p className="mt-1 text-xs text-muted-foreground">A5 · 148 × 210 mm · full colour · free to download</p>
    <ul className="mt-4 grid grid-cols-4 gap-2">{palette.best.map((swatch) => <li key={swatch.name}><div className="h-9 rounded-sm border border-border" style={{ background: swatch.hex }} /><p className="mt-1 text-[9px] leading-tight">{swatch.name}</p></li>)}</ul>
    <h4 className="mt-4 text-xs font-medium">Best neutrals</h4>
    <ul className="mt-2 grid grid-cols-4 gap-2">{palette.neutrals.map((swatch) => <li key={swatch.name}><div className="h-7 rounded-sm border border-border" style={{ background: swatch.hex }} /><p className="mt-1 text-[9px] leading-tight">{swatch.name}</p></li>)}</ul>
    <p className="mt-4 text-xs"><span className="font-medium">Best metal:</span> {palette.metal}</p>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    <Button className="mt-4" variant="outline" disabled={busy} onClick={() => void download()}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}{busy ? 'Preparing…' : 'Download A5 palette card'}</Button>
    <footer className="mt-5 border-t border-border pt-3 text-[10px] text-muted-foreground">{PALETTE_BYLINE}</footer>
  </article>;
}

function Card({ card, items, remove }: { card: PrintCard; items: WardrobeItem[]; remove: () => void }) {
  const board = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [storyBusy, setStoryBusy] = useState(false);
  const [error, setError] = useState('');
  const filename = card.title.replace(/[^a-z0-9]+/gi, '-');
  const prepare = async () => {
    if (!board.current) return;
    setBusy(true); setError('');
    try { setPdf(await createA5Pdf(card.title, items, board.current, card.rationale)); }
    catch (e) { setError(e instanceof Error ? e.message : 'PDF failed.'); }
    finally { setBusy(false); }
  };
  const downloadStory = async () => {
    if (!board.current) return;
    setStoryBusy(true); setError('');
    try {
      const story = await createInstagramStory(card.title, items, board.current, card.rationale);
      downloadBlob(story, `${filename}-instagram-story.png`);
    } catch (e) { setError(e instanceof Error ? e.message : 'Instagram Story export failed.'); }
    finally { setStoryBusy(false); }
  };
  return <article className="rounded-lg border border-border bg-card p-4">
    <div className="flex items-start justify-between gap-2"><h2 className="break-words font-serif text-xl">{card.title}</h2><Button size="icon" variant="ghost" aria-label={`Remove card ${card.title}`} onClick={remove}><Trash2 className="h-4 w-4" /></Button></div>
    <p className="mt-1 text-xs text-muted-foreground">A5 · 148 × 210 mm · full colour</p>
    <SampleTag itemIds={items.map((item) => item.id)} className="mt-2 text-[10px]" />
    <div ref={board} className="mt-4"><OutfitArrangement items={items} /></div>
    <div className="mt-4 border-t border-border pt-4"><p className="text-xs leading-relaxed">{items.map((item) => item.name).join(' · ')}</p>{card.rationale && <><h3 className="mt-3 text-sm font-medium">How to wear it</h3><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{card.rationale}</p></>}</div>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    <div className="mt-5 flex flex-wrap gap-2">
      <Button variant="outline" disabled={!items.length || busy || storyBusy} onClick={() => { if (pdf) downloadBlob(pdf, `${filename}-A5.pdf`); else void prepare(); }}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : pdf ? <Download className="h-4 w-4" /> : <Printer className="h-4 w-4" />}{busy ? 'Preparing…' : pdf ? 'Download A5 PDF' : 'Prepare A5 PDF'}</Button>
      <Button variant="outline" disabled={!items.length || busy || storyBusy} onClick={() => void downloadStory()}>{storyBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Smartphone className="h-4 w-4" />}{storyBusy ? 'Preparing…' : 'Instagram Story size'}</Button>
    </div>
    <p className="mt-2 text-[11px] text-muted-foreground">Story download: 1080 × 1920 pixel PNG.</p>
    <footer className="mt-5 border-t border-border pt-3 text-[10px] leading-relaxed text-muted-foreground">{CARD_FOOTER}<br />{APP_ADDRESS}</footer>
  </article>;
}
