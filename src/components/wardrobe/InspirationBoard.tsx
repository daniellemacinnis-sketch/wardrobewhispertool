import { useState } from 'react';
import { Pin, Camera, Plus, Trash2, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { InspirationDetails } from './InspirationDetails';
import { InspirationPhoto, peekPhoto } from './InspirationPhoto';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { socialUrl, useToolState, type Inspiration } from '@/lib/wardrobe/tools';
import type { InspirationProvider } from '@/lib/wardrobe/inspiration-preview';

const ICONS = { pinterest: Pin, instagram: Camera } as const;

export function InspirationBoard({ provider }: { provider: InspirationProvider }) {
  const [entries, setEntries] = useToolState<Inspiration[]>(`ww:${provider}-ideas:v1`, []);
  const [boards, setBoards] = useToolState<string[]>(`ww:${provider}-boards:v1`, ['My inspiration']);
  const [board, setBoard] = useState('all');
  const [newBoard, setNewBoard] = useState('');
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const Icon = ICONS[provider];

  const save = () => {
    try {
      const safe = socialUrl(url, provider);
      if (!title.trim()) throw new Error('Add a title.');
      setEntries([{ id: crypto.randomUUID(), title: title.trim(), url: safe, notes: notes.trim(), board: board === 'all' ? (boards[0] ?? 'My inspiration') : board }, ...entries]);
      setUrl(''); setTitle(''); setNotes(''); setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save.'); }
  };

  const filtered = entries.filter(e => board === 'all' || e.board === board);

  return <div className="grid items-start gap-10 lg:grid-cols-[320px_1fr]">
    <section className="space-y-5">
      <div><Label>Collection</Label>
        <Select value={board} onValueChange={setBoard}>
          <SelectTrigger className="mt-2"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="all">All collections</SelectItem>{boards.map(b => <SelectItem value={b} key={b}>{b}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (newBoard.trim()) { setBoards([...new Set([...boards, newBoard.trim()])]); setBoard(newBoard.trim()); setNewBoard(''); } }}>
        <Input aria-label="New collection" placeholder="New collection" value={newBoard} onChange={e => setNewBoard(e.target.value)} maxLength={80} />
        <Button size="icon" type="submit" aria-label="Create collection"><Plus className="h-4 w-4" /></Button>
      </form>
      <form className="space-y-4 border-t border-border pt-5" onSubmit={e => { e.preventDefault(); save(); }}>
        <div><Label htmlFor="idea-title">Title or account</Label><Input id="idea-title" value={title} onChange={e => setTitle(e.target.value)} required maxLength={120} /></div>
        <div><Label htmlFor="idea-url">{provider === 'pinterest' ? 'Pin or board link' : 'Account or post link'}</Label><Input id="idea-url" type="url" placeholder={`https://www.${provider}.com/…`} value={url} onChange={e => setUrl(e.target.value)} required /></div>
        <div><Label htmlFor="idea-notes">{provider === 'pinterest' ? 'What caught your eye?' : 'Caption or your commentary'}</Label><Textarea id="idea-notes" value={notes} onChange={e => setNotes(e.target.value)} maxLength={2000} /></div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit"><Icon className="h-4 w-4" />Save inspiration</Button>
      </form>
      <InspirationDetails title={provider === 'pinterest' ? 'Pinterest inspiration' : 'Instagram inspiration'} url={`https://www.${provider}.com/`} label={provider === 'pinterest' ? 'Pinterest source' : 'Instagram source'} />
    </section>

    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-serif text-2xl">{board === 'all' ? 'Your inspiration' : board}</h2>
        <Button variant="ghost" disabled={!filtered.length} onClick={async () => { try { await navigator.clipboard.writeText(filtered.map(e => `${e.title}\n${e.url}\n${e.notes}`).join('\n\n')); toast.success('Collection links copied.'); } catch { toast.error('Could not copy links.'); } }}>
          <Copy className="h-4 w-4" />Copy collection
        </Button>
      </div>
      {!filtered.length
        ? <div className="border-y border-border py-14 text-center"><Icon className="mx-auto h-10 w-10 text-rose" /><p className="mt-4 font-serif text-xl">A fresh page for your ideas</p></div>
        : <div className="grid gap-4 sm:grid-cols-2">{filtered.map(entry => <InspirationCard key={entry.id} entry={entry} provider={provider} onRemove={() => setEntries(entries.filter(e => e.id !== entry.id))} />)}</div>}
    </section>
  </div>;
}

function InspirationCard({ entry, provider, onRemove }: { entry: Inspiration; provider: InspirationProvider; onRemove: () => void }) {
  const [photo, setPhoto] = useState<string | null>(() => peekPhoto(entry.url));
  const Icon = ICONS[provider];
  return <article className="overflow-hidden rounded-lg border border-border bg-card">
    <div className="relative">
      <InspirationPhoto url={entry.url} provider={provider} title={entry.title} onResolved={setPhoto} />
      <Button size="icon" variant="ghost" aria-label={`Remove ${entry.title}`} onClick={onRemove} className="absolute right-2 top-2 rounded-full bg-card/90 backdrop-blur"><Trash2 className="h-4 w-4" /></Button>
    </div>
    <div className="p-5">
      <p className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="h-4 w-4 text-rose" />{entry.board}</p>
      <h3 className="mt-1 break-words font-serif text-xl">{entry.title}</h3>
      {entry.notes && <p className="mt-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">{entry.notes}</p>}
      <div className="mt-4"><InspirationDetails title={entry.title} url={entry.url} notes={entry.notes} image={photo ?? undefined} label="View saved inspiration" /></div>
    </div>
  </article>;
}
