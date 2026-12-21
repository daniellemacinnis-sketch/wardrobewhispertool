import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { DRAPING_NOTE, PALETTES, SAMPLE_SEASON, type Palette, type Swatch } from '@/lib/wardrobe/colour-palette';

function Swatches({ swatches, large }: { swatches: Swatch[]; large?: boolean }) {
  return <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
    {swatches.map((swatch) => <li key={swatch.name} className="overflow-hidden rounded-lg border border-border bg-card">
      <div className={large ? 'h-16' : 'h-12'} style={{ background: swatch.hex }} />
      <p className="px-2 py-1.5 text-xs font-medium">{swatch.name}</p>
    </li>)}
  </ul>;
}

/** A small, clearly labelled example used to explain the quiz before someone starts. */
export function PaletteExample({ full = false }: { full?: boolean }) {
  const palette = PALETTES[SAMPLE_SEASON];
  return <article className="rounded-xl border border-border bg-card p-4 sm:p-5">
    <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground"><Badge variant="secondary">Example</Badge><span>One of 12 seasonal palettes</span></div>
    <h3 className="mt-2 font-serif text-2xl">{palette.name}</h3>
    <p className="mt-2 text-sm text-muted-foreground">{palette.meaning}</p>
    <h4 className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{full ? '16 best colours' : 'A few of its best colours'}</h4>
    <Swatches swatches={full ? palette.best : palette.best.slice(0, 8)} large={full} />
    <p className="mt-4 text-sm"><span className="font-medium">Best metal:</span> {palette.metal}</p>
  </article>;
}

/** The full palette result: name, meaning, best colours, neutrals, colours to keep away from the face and best metal. */
export function PaletteResult({ palette, eyebrow, children }: { palette: Palette; eyebrow: ReactNode; children?: ReactNode }) {
  return <article>
    <section className="border-y border-border py-7">
      <div className="flex flex-wrap items-center gap-2 text-xs uppercase text-muted-foreground">{eyebrow}</div>
      <h2 className="mt-2 font-serif text-4xl">{palette.name}</h2>
      <p className="mt-3 max-w-2xl text-muted-foreground">{palette.meaning}</p>
      {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
    </section>
    <section className="mt-8"><h3 className="font-serif text-2xl">Your 16 best colours</h3><Swatches swatches={palette.best} large /></section>
    <div className="mt-8 grid gap-8 md:grid-cols-2">
      <section><h3 className="font-serif text-xl">Your 4 best neutrals</h3><Swatches swatches={palette.neutrals} /></section>
      <section><h3 className="font-serif text-xl">Keep these away from your face</h3><Swatches swatches={palette.away} /></section>
    </div>
    <section className="mt-8 rounded-lg border border-border bg-card p-5"><h3 className="font-serif text-xl">Your best metal</h3><p className="mt-1 text-sm">{palette.metal}</p></section>
    <p className="mt-6 text-sm text-muted-foreground">{DRAPING_NOTE}</p>
  </article>;
}
