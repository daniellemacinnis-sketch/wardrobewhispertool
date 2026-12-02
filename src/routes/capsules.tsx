import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil, Check, ArrowLeft, Sparkles, RefreshCcw, Bookmark, CheckCircle2, Share2, ExternalLink, Copy } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/wardrobe/AppShell";
import { GarmentVisual } from "@/components/wardrobe/GarmentVisual";
import { OutfitCard } from "@/components/wardrobe/OutfitCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { useWardrobe, useCapsules, usePreferences, useHistory, recordFirstOutfit, type Capsule } from "@/lib/wardrobe/store";
import { generateOutfit } from "@/lib/wardrobe/generator";
import { encodeSharePayload, type SharedItem } from "@/lib/wardrobe/share";
import type { Category, Mood, Occasion, Outfit, WardrobeItem, Weather } from "@/lib/wardrobe/types";

const OCCASIONS: Occasion[] = ["Work", "Client meeting", "Casual", "Dinner", "Travel"];
const WEATHERS: Weather[] = ["Cold", "Mild", "Warm", "Rainy"];
const MOODS: Mood[] = ["Polished", "Relaxed", "Creative", "Minimal"];

export const Route = createFileRoute("/capsules")({
  head: () => ({
    meta: [
      { title: "Capsules: Wardrobe Whisper" },
      {
        name: "description",
        content: "Build focused capsule sets from your wardrobe: travel edits, work rotations, seasonal capsules.",
      },
      { property: "og:title", content: "Capsules: Wardrobe Whisper" },
      {
        property: "og:description",
        content: "Build focused capsule sets from your wardrobe: travel edits, work rotations, seasonal capsules.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CapsulesPage,
});

const CATEGORY_ORDER: Category[] = ["top", "tunic", "bottom", "dress", "layer", "footwear", "accessory"];

function CapsulesPage() {
  const { items, ready: itemsReady } = useWardrobe();
  const { capsules, ready, createCapsule, updateCapsule, removeCapsule } = useCapsules();
  const [openId, setOpenId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Capsule | null>(null);
  const [creating, setCreating] = useState(false);

  const itemsById = useMemo(
    () => Object.fromEntries(items.map((i) => [i.id, i])),
    [items],
  );

  const active = openId ? capsules.find((c) => c.id === openId) : null;

  if (active) {
    const capsuleItems = active.itemIds
      .map((id) => itemsById[id])
      .filter(Boolean) as WardrobeItem[];
    const grouped = CATEGORY_ORDER.map((cat) => ({
      cat,
      pieces: capsuleItems.filter((i) => i.category === cat),
    })).filter((g) => g.pieces.length);

    return (
      <AppShell>
        <Toaster />
        <div className="flex items-center justify-between gap-3">
          <Button variant="ghost" size="sm" onClick={() => setOpenId(null)}>
            <ArrowLeft className="mr-1.5 h-4 w-4" /> All capsules
          </Button>
          <div className="flex gap-2">
            <ShareCapsuleButton capsule={active} capsuleItems={capsuleItems} />
            <Button variant="outline" size="sm" onClick={() => setEditing(active)}>
              <Pencil className="mr-1.5 h-3.5 w-3.5" /> Edit
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                removeCapsule(active.id);
                setOpenId(null);
                toast(`Deleted "${active.name}".`);
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Capsule
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{active.name}</h1>
          {active.description && (
            <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
              {active.description}
            </p>
          )}
          <div className="mt-2 text-xs text-muted-foreground">
            {capsuleItems.length} pieces
          </div>
        </div>

        <CapsuleSuggest capsuleItems={capsuleItems} itemsById={itemsById} />



        {grouped.map(({ cat, pieces }) => (
          <section key={cat} className="mt-8">
            <div className="mb-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              {cat}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {pieces.map((it) => (
                <div key={it.id} className="card-elevated overflow-hidden">
                  <GarmentVisual item={it} />
                  <div className="space-y-1 p-3">
                    <div className="line-clamp-1 text-sm font-medium">{it.name}</div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {it.color}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
          {editing && (
            <CapsuleDialog
              items={items}
              initial={editing}
              onSubmit={(patch) => {
                updateCapsule(editing.id, patch);
                setEditing(null);
                toast("Capsule updated.");
              }}
              onClose={() => setEditing(null)}
            />
          )}
        </Dialog>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Toaster />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Focused edits
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">Capsules</h1>
          <p className="mt-1 max-w-xl text-sm text-muted-foreground">
            Group a handful of pieces that travel, mix and layer well together: a Milan long weekend, a Monday-to-Thursday work rotation, a Sunday-slow palette.
          </p>
        </div>
        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" /> New capsule
            </Button>
          </DialogTrigger>
          <CapsuleDialog
            items={items}
            onSubmit={(input) => {
              createCapsule(input);
              setCreating(false);
              toast(`Created "${input.name}".`);
            }}
            onClose={() => setCreating(false)}
          />
        </Dialog>
      </div>

      {!ready || !itemsReady ? null : capsules.length === 0 ? (
        <div className="mt-10 card-elevated p-10 text-center">
          <div className="font-serif text-xl">No capsules yet</div>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Start with a five-piece travel capsule, or a shortlist of your favourite work-rotation staples.
          </p>
          <Button className="mt-5" onClick={() => setCreating(true)}>
            <Plus className="mr-2 h-4 w-4" /> Build your first capsule
          </Button>
          <div className="mt-3 text-xs text-muted-foreground">
            Or <Link to="/wardrobe" className="underline">browse the wardrobe</Link> first.
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {capsules.map((c) => {
            const pieces = c.itemIds
              .map((id) => itemsById[id])
              .filter(Boolean) as WardrobeItem[];
            const preview = pieces.slice(0, 4);
            return (
              <button
                key={c.id}
                onClick={() => setOpenId(c.id)}
                className="card-elevated card-elevated-hover overflow-hidden text-left"
              >
                <div className="grid grid-cols-2 gap-px bg-border/50">
                  {preview.map((it) => (
                    <div key={it.id} className="bg-[oklch(0.965_0.012_85)]">
                      <GarmentVisual item={it} frame="flat" />
                    </div>
                  ))}
                  {preview.length === 0 && (
                    <div className="col-span-2 grid h-32 place-items-center bg-[oklch(0.965_0.012_85)] text-xs text-muted-foreground">
                      Empty capsule
                    </div>
                  )}
                  {preview.length > 0 && preview.length < 4 &&
                    Array.from({ length: 4 - preview.length }).map((_, i) => (
                      <div key={`ph-${i}`} className="bg-[oklch(0.97_0.008_85)]" />
                    ))}
                </div>
                <div className="p-4">
                  <div className="font-serif text-lg leading-tight">{c.name}</div>
                  {c.description && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                  <div className="mt-2 flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
                    <Badge variant="outline" className="text-[10px]">{pieces.length} pieces</Badge>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}

function CapsuleDialog({
  items,
  initial,
  onSubmit,
  onClose,
}: {
  items: WardrobeItem[];
  initial?: Capsule;
  onSubmit: (input: { name: string; description?: string; itemIds: string[] }) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initial?.itemIds ?? []),
  );
  const [filter, setFilter] = useState<Category | "all">("all");

  const filtered = filter === "all" ? items : items.filter((i) => i.category === filter);

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <DialogContent className="max-h-[90vh] max-w-3xl overflow-hidden p-0">
      <div className="flex max-h-[90vh] flex-col">
        <DialogHeader className="border-b border-border/60 p-6">
          <DialogTitle className="font-serif text-2xl">
            {initial ? "Edit capsule" : "New capsule"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid gap-4 sm:grid-cols-[1fr_1fr]">
            <div>
              <Label className="mb-1 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Name
              </Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Milan long weekend"
              />
            </div>
            <div>
              <Label className="mb-1 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
                Note (optional)
              </Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Palette, occasion, feel…"
                rows={1}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
              Pieces · {selected.size} selected
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["all", ...CATEGORY_ORDER] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setFilter(c)}
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[11px] capitalize transition-colors",
                    filter === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-muted-foreground hover:text-foreground",
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
            {filtered.map((it) => {
              const on = selected.has(it.id);
              return (
                <button
                  key={it.id}
                  type="button"
                  onClick={() => toggle(it.id)}
                  className={cn(
                    "group relative overflow-hidden rounded-xl border-2 text-left transition-all",
                    on ? "border-primary shadow-soft" : "border-transparent hover:border-border",
                  )}
                >
                  <GarmentVisual item={it} frame="flat" />
                  {on && (
                    <div className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-primary text-primary-foreground shadow-soft">
                      <Check className="h-3.5 w-3.5" strokeWidth={3} />
                    </div>
                  )}
                  <div className="p-2">
                    <div className="line-clamp-1 text-xs font-medium">{it.name}</div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      {it.category}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <DialogFooter className="border-t border-border/60 p-4">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => {
              if (!name.trim()) {
                toast("Give the capsule a name.");
                return;
              }
              if (selected.size === 0) {
                toast("Pick at least one piece.");
                return;
              }
              onSubmit({
                name,
                description: description || undefined,
                itemIds: Array.from(selected),
              });
            }}
          >
            {initial ? "Save capsule" : "Create capsule"}
          </Button>
        </DialogFooter>
      </div>
    </DialogContent>
  );
}

function CapsuleSuggest({
  capsuleItems,
  itemsById,
}: {
  capsuleItems: WardrobeItem[];
  itemsById: Record<string, WardrobeItem>;
}) {
  const { prefs } = usePreferences();
  const { save, markWorn } = useHistory();
  const [occasion, setOccasion] = useState<Occasion>("Work");
  const [weather, setWeather] = useState<Weather>(prefs.defaultWeather);
  const [mood, setMood] = useState<Mood>("Polished");
  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [avoid, setAvoid] = useState<Set<string>>(new Set());

  const suggest = () => {
    const next = generateOutfit({
      items: capsuleItems,
      occasion,
      weather,
      mood,
      prefs,
      avoidSignatures: avoid,
    });
    if (!next) {
      toast("Not enough pieces in this capsule for that combination. Try a different occasion, weather or mood.");
      return;
    }
    setOutfit(next);
    recordFirstOutfit();
    setAvoid((prev) => {
      const n = new Set(prev);
      n.add([...next.itemIds].sort().join("|"));
      return n;
    });
  };

  return (
    <section className="mt-10 space-y-5 card-elevated p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Style this capsule
          </div>
          <h2 className="mt-1 font-serif text-2xl">Suggest from capsule</h2>
          <p className="mt-1 max-w-lg text-sm text-muted-foreground">
            Compose an outfit using only the pieces in this capsule.
          </p>
        </div>
      </div>

      <ChipRow label="Occasion" options={OCCASIONS} value={occasion} onChange={setOccasion} />
      <ChipRow label="Weather" options={WEATHERS} value={weather} onChange={setWeather} />
      <ChipRow label="Mood" options={MOODS} value={mood} onChange={setMood} />

      <div className="pt-2">
        <Button size="lg" onClick={suggest} disabled={capsuleItems.length === 0}>
          <Sparkles className="mr-2 h-4 w-4" /> Suggest an outfit
        </Button>
      </div>

      {outfit && (
        <div className="space-y-4 pt-2">
          <OutfitCard outfit={outfit} itemsById={itemsById} />
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={suggest}>
              <RefreshCcw className="mr-2 h-4 w-4" /> Try another
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                save({ outfit });
                toast("Saved to your outfits.");
              }}
            >
              <Bookmark className="mr-2 h-4 w-4" /> Save outfit
            </Button>
            <Button
              onClick={() => {
                markWorn({ outfit });
                toast("Nice, logged as worn today.");
              }}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" /> Mark as worn
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}

function ChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <div className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt === value;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : "border-border bg-background text-foreground/80 hover:border-foreground/40 hover:text-foreground",
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ShareCapsuleButton({
  capsule,
  capsuleItems,
}: {
  capsule: Capsule;
  capsuleItems: WardrobeItem[];
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    const items: SharedItem[] = capsuleItems.map((i) => ({
      id: i.id,
      name: i.name,
      category: i.category,
      color: i.color,
      colorHex: i.colorHex,
      pattern: i.pattern,
      season: i.season,
      warmth: i.warmth,
      formality: i.formality,
      imageUrl: i.imageUrl,
    }));
    const encoded = encodeSharePayload({
      v: 1,
      name: capsule.name,
      description: capsule.description,
      items,
      sharedAt: Date.now(),
    });
    return `${window.location.origin}/share/capsule?d=${encoded}`;
  }, [capsule, capsuleItems]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast("Link copied. Anyone with it can view this capsule.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast("Couldn't copy. Long-press the link to share manually.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={capsuleItems.length === 0}>
          <Share2 className="mr-1.5 h-3.5 w-3.5" /> Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">Share this capsule</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            A read-only preview board of{" "}
            <span className="font-medium text-foreground">{capsule.name}</span>: the {capsuleItems.length} pieces with their flat-lay images. Anyone with the link can view; nothing syncs back.
          </p>
          <div className="flex items-center gap-2">
            <Input readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} className="text-xs" />
            <Button type="button" variant="secondary" size="sm" onClick={copy}>
              {copied ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
          <div className="text-[11px] text-muted-foreground">
            The whole capsule is encoded in the link itself, so long URLs are normal.
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>Close</Button>
          <Button asChild>
            <a href={shareUrl} target="_blank" rel="noreferrer">
              <ExternalLink className="mr-1.5 h-3.5 w-3.5" /> Open preview
            </a>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
