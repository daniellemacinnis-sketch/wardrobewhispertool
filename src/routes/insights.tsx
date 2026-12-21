import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Shirt, Palette, Thermometer, Flame } from "lucide-react";

import { AppShell } from "@/components/wardrobe/AppShell";
import { GarmentVisual } from "@/components/wardrobe/GarmentVisual";
import { useHistory, useWardrobe } from "@/lib/wardrobe/store";
import type { Category, WardrobeItem } from "@/lib/wardrobe/types";
import { useSavedPalette } from "@/lib/wardrobe/tools";
import { paletteShare } from "@/lib/wardrobe/colour-palette";

export const Route = createFileRoute("/insights")({
  head: () => ({
    meta: [
      { title: "Insights: Wardrobe Whisper" },
      {
        name: "description",
        content: "See what you actually wear, colour balance across your wardrobe, and pieces overdue for a run.",
      },
      { property: "og:title", content: "Insights: Wardrobe Whisper" },
      {
        property: "og:description",
        content: "See what you actually wear, colour balance across your wardrobe, and pieces overdue for a run.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: InsightsPage,
});

const CATEGORY_ORDER: Category[] = ["top", "tunic", "bottom", "dress", "layer", "accessory", "footwear"];

function InsightsPage() {
  const { items } = useWardrobe();
  const { worn } = useHistory();
  const { palette, signedIn } = useSavedPalette();
  const share = palette ? paletteShare(items, palette) : null;

  const wearCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const w of worn) for (const id of w.outfit.itemIds) m.set(id, (m.get(id) ?? 0) + 1);
    return m;
  }, [worn]);

  const byCategory = useMemo(() => {
    const g: Record<string, WardrobeItem[]> = {};
    for (const it of items) (g[it.category] ??= []).push(it);
    return g;
  }, [items]);

  const colorGroups = useMemo(() => groupColors(items), [items]);

  const mostWorn = useMemo(
    () =>
      [...items]
        .filter((i) => (wearCount.get(i.id) ?? 0) > 0)
        .sort((a, b) => (wearCount.get(b.id) ?? 0) - (wearCount.get(a.id) ?? 0))
        .slice(0, 4),
    [items, wearCount],
  );

  const overdue = useMemo(
    () =>
      [...items]
        .filter((i) => (wearCount.get(i.id) ?? 0) === 0)
        .sort((a, b) => a.createdAt - b.createdAt)
        .slice(0, 4),
    [items, wearCount],
  );

  const totalWorn = worn.length;
  const distinctPieces = new Set(worn.flatMap((w) => w.outfit.itemIds)).size;
  const rotationPct = items.length ? Math.round((distinctPieces / items.length) * 100) : 0;

  return (
    <AppShell>
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Wardrobe intelligence
        </div>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl">Insights</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          What's actually earning its hanger space.
        </p>
      </div>

      {/* Top stats */}
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile icon={<Shirt className="h-4 w-4" />} label="Pieces" value={items.length.toString()} />
        <StatTile icon={<Flame className="h-4 w-4" />} label="Outfits worn" value={totalWorn.toString()} />
        <StatTile icon={<Palette className="h-4 w-4" />} label="Rotation" value={`${rotationPct}%`} hint={`${distinctPieces}/${items.length} pieces`} />
        <StatTile icon={<Thermometer className="h-4 w-4" />} label="Colour families" value={colorGroups.length.toString()} />
      </div>

      {(share || signedIn) && (
        <section className="mt-6 card-elevated p-5 sm:p-6" aria-labelledby="palette-share-title">
          <h2 id="palette-share-title" className="font-serif text-xl">In my palette</h2>
          {share && palette ? (
            <>
              <p className="mt-2 font-serif text-4xl">{share.percent}%</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {share.in} of {share.total} pieces are in your {palette.name} palette. {share.neutral} are neutral and {share.away} are best away from the face.
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
                <div className="h-full rounded-full bg-primary/80" style={{ width: `${share.percent}%` }} />
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              Find your colour palette to see how much of your wardrobe suits it.{" "}
              <Link to="/colour-palette" className="underline underline-offset-4">Take the Colour palette quiz</Link>
            </p>
          )}
        </section>
      )}

      {/* Category balance */}
      <section className="mt-10">
        <h2 className="font-serif text-xl">Category balance</h2>
        <p className="mt-1 text-sm text-muted-foreground">How the wardrobe splits by role.</p>
        <div className="mt-4 card-elevated p-5 sm:p-6">
          <div className="space-y-3">
            {CATEGORY_ORDER.map((c) => {
              const n = byCategory[c]?.length ?? 0;
              const pct = items.length ? (n / items.length) * 100 : 0;
              return (
                <div key={c}>
                  <div className="flex items-center justify-between text-sm">
                    <span className="capitalize text-foreground/80">{c}</span>
                    <span className="text-muted-foreground">{n}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary/80"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Colour palette */}
      <section className="mt-10">
        <h2 className="font-serif text-xl">Palette</h2>
        <p className="mt-1 text-sm text-muted-foreground">The colours running through the collection.</p>
        <div className="mt-4 card-elevated p-5 sm:p-6">
          <div className="flex flex-wrap gap-3">
            {colorGroups.map((g) => (
              <div key={g.color} className="flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5">
                <span
                  className="h-4 w-4 rounded-full border border-black/10"
                  style={{ background: g.hex }}
                />
                <span className="text-sm">
                  <span className="capitalize">{g.color}</span>
                  <span className="ml-1.5 text-muted-foreground">·&nbsp;{g.count}</span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Most worn / Overdue */}
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <Panel title="Most worn" subtitle="Real MVPs.">
          {mostWorn.length ? (
            <ItemRow items={mostWorn} wearCount={wearCount} />
          ) : (
            <p className="text-sm text-muted-foreground">Mark outfits as worn on Today to see what's climbing.</p>
          )}
        </Panel>
        <Panel title="Overdue for a run" subtitle="Not worn recently. Worth a shout.">
          {overdue.length ? (
            <ItemRow items={overdue} wearCount={wearCount} />
          ) : (
            <p className="text-sm text-muted-foreground">Every piece has had its moment. Nice work.</p>
          )}
        </Panel>
      </div>
    </AppShell>
  );
}

function StatTile({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="card-elevated p-4">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground">
        <span className="grid h-6 w-6 place-items-center rounded-md bg-accent text-accent-foreground">
          {icon}
        </span>
        {label}
      </div>
      <div className="mt-2 font-serif text-2xl">{value}</div>
      {hint && <div className="text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card-elevated p-5 sm:p-6">
      <h3 className="font-serif text-lg">{title}</h3>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function ItemRow({ items, wearCount }: { items: WardrobeItem[]; wearCount: Map<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((it) => (
        <div key={it.id}>
          <GarmentVisual item={it} frame="flat" />
          <div className="mt-1.5 line-clamp-2 text-sm font-medium">{it.name}</div>
          <div className="text-[11px] text-muted-foreground">
            {wearCount.get(it.id) ?? 0} wears
          </div>
        </div>
      ))}
    </div>
  );
}

function groupColors(items: WardrobeItem[]) {
  const m = new Map<string, { color: string; hex: string; count: number }>();
  for (const it of items) {
    const key = it.color.toLowerCase();
    const cur = m.get(key);
    if (cur) cur.count += 1;
    else m.set(key, { color: it.color, hex: it.colorHex, count: 1 });
  }
  return [...m.values()].sort((a, b) => b.count - a.count);
}
