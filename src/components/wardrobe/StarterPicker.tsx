import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { WardrobeItem } from '@/lib/wardrobe/types';
import {
  STARTER_CUTS, STARTER_GROUPS, coloursFor, makeStarterItems, otherColoursFor, ownedStarterKeys, popularCuts,
  selectionCount, starterKey, toggleColour, type StarterCut, type StarterSelection,
} from '@/lib/wardrobe/starter';
import { StarterArt } from './StarterArt';

const UNCHOSEN_FILL = '#ebe5d9';

/**
 * "Start with the basics": tap a cut, choose one or more colours, then add them all in one go.
 * Colours already in the wardrobe for a cut are left out.
 */
export function StarterPicker({ items, onAdd, footerClassName }: {
  items: readonly WardrobeItem[];
  onAdd: (added: WardrobeItem[]) => void;
  /** Positions the sticky colour and add bar, for example above the phone navigation. */
  footerClassName?: string;
}) {
  const [selection, setSelection] = useState<StarterSelection>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const owned = useMemo(() => ownedStarterKeys(items), [items]);
  const count = selectionCount(selection);
  const active = STARTER_CUTS.find((entry) => entry.id === activeId);
  const available = (entry: StarterCut) => coloursFor(entry).filter((colour) => !owned.has(starterKey(entry.id, colour.name)));
  const availableOther = (entry: StarterCut) => otherColoursFor(entry).filter((colour) => !owned.has(starterKey(entry.id, colour.name)));

  const tile = (entry: StarterCut) => {
    const chosen = selection[entry.id] ?? [];
    const isActive = entry.id === activeId;
    return (
      <button
        key={entry.id}
        type="button"
        aria-pressed={chosen.length > 0}
        aria-expanded={isActive}
        onClick={() => setActiveId(isActive ? null : entry.id)}
        className={cn(
          'relative flex flex-col items-center rounded-xl border bg-card p-2 text-center transition-colors',
          isActive ? 'border-primary ring-2 ring-primary/30' : chosen.length ? 'border-primary' : 'border-border hover:border-foreground/40',
        )}
      >
        {chosen.length > 0 && <span className="absolute right-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="h-3 w-3" /><span className="sr-only">Selected</span></span>}
        <StarterArt cut={entry.id} fill={chosen[0]?.hex ?? UNCHOSEN_FILL} className="h-24 w-full sm:h-28" />
        <span className="mt-1 text-xs font-medium leading-tight">{entry.label}</span>
        <span className="mt-1 flex min-h-4 flex-wrap items-center justify-center gap-1 text-[10px] leading-tight text-muted-foreground">
          {chosen.map((colour) => <span key={colour.name} className="inline-flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full border border-black/20" style={{ background: colour.hex }} />{colour.name}</span>)}
        </span>
      </button>
    );
  };
  const grid = (cuts: StarterCut[]) => <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-6">{cuts.map(tile)}</div>;

  return (
    <div>
      {showAll ? (
        <div className="space-y-5">
          {STARTER_GROUPS.map((group) => (
            <section key={group} aria-label={group}>
              <h3 className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">{group}</h3>
              {grid(STARTER_CUTS.filter((entry) => entry.group === group))}
            </section>
          ))}
        </div>
      ) : (
        <section aria-label="Most people own these">
          <h3 className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">Most people own these</h3>
          {grid(popularCuts())}
        </section>
      )}
      <Button variant="link" className="mt-3 px-0" onClick={() => setShowAll((value) => !value)}>
        {showAll ? 'Show most popular only' : 'See all basics'}
      </Button>

      <div className={cn('sticky bottom-0 z-10 -mx-1 mt-3 space-y-3 border-t border-border bg-background/95 px-1 py-3 backdrop-blur', footerClassName)}>
        {active ? (
          <div role="group" aria-label={`Colours for ${active.label}`}>
            <div className="mb-2 text-sm font-medium">{active.label}: which colours do you own?</div>
            <div className="flex flex-wrap items-center gap-2">
              {available(active).map((colour) => {
                const on = (selection[active.id] ?? []).some((entry) => entry.name === colour.name);
                return (
                  <button
                    key={colour.name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelection((current) => toggleColour(current, active.id, colour))}
                    className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs', on ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-foreground/40')}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: colour.hex }} />
                    {colour.name}
                  </button>
                );
              })}
              {(selection[active.id] ?? []).filter((colour) => !coloursFor(active).some((entry) => entry.name === colour.name)).map((colour) => (
                <button key={colour.name} type="button" aria-pressed onClick={() => setSelection((current) => toggleColour(current, active.id, colour))} className="inline-flex items-center gap-1.5 rounded-full border border-primary bg-primary px-3 py-1.5 text-xs text-primary-foreground">
                  <span className="h-3.5 w-3.5 rounded-full border border-black/20" style={{ background: colour.hex }} />{colour.name}
                </button>
              ))}
              {availableOther(active).length > 0 && (
                <Select
                  value=""
                  onValueChange={(name) => {
                    const colour = availableOther(active).find((entry) => entry.name === name);
                    if (colour && !(selection[active.id] ?? []).some((entry) => entry.name === name)) setSelection((current) => toggleColour(current, active.id, colour));
                  }}
                >
                  <SelectTrigger aria-label="Other colour" className="h-8 w-auto gap-2 rounded-full text-xs"><SelectValue placeholder="Other colour" /></SelectTrigger>
                  <SelectContent>
                    {availableOther(active).map((colour) => (
                      <SelectItem key={colour.name} value={colour.name}>
                        <span className="inline-flex items-center gap-2"><span className="h-3 w-3 rounded-full border border-black/20" style={{ background: colour.hex }} />{colour.name}</span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              {available(active).length === 0 && availableOther(active).length === 0 && <span className="text-xs text-muted-foreground">You already have this in every colour.</span>}
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">Tap a piece to choose its colours. You can pick more than one colour.</p>
        )}
        <Button
          className="w-full"
          size="lg"
          disabled={count === 0}
          onClick={() => { const added = makeStarterItems(selection, items, Date.now()); setSelection({}); setActiveId(null); onAdd(added); }}
        >
          Add {count} {count === 1 ? 'piece' : 'pieces'} to my wardrobe
        </Button>
      </div>
    </div>
  );
}
