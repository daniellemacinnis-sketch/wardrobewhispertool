import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Plus, Trash2, Pencil, RotateCcw, Upload, Sparkles, Loader2, RefreshCw, Heart, Camera, Shirt, Palette } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/wardrobe/AppShell";
import { GarmentVisual } from "@/components/wardrobe/GarmentVisual";
import { WardrobeExport } from "@/components/wardrobe/WardrobeExport";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { useWardrobe } from "@/lib/wardrobe/store";
import { StarterPicker } from "@/components/wardrobe/StarterPicker";
import { StarterOnboarding } from "@/components/wardrobe/StarterOnboarding";
import { STARTER_CUTS, canEditItem, starterCut, starterName, staysStarter } from "@/lib/wardrobe/starter";
import { useSavedPalette } from "@/lib/wardrobe/tools";
import { BADGE_LABELS, paletteBadge, type PaletteBadge } from "@/lib/wardrobe/colour-palette";
import type {
  Category,
  Formality,
  Pattern,
  Season,
  WardrobeItem,
  Warmth,
} from "@/lib/wardrobe/types";

export const Route = createFileRoute("/wardrobe")({
  validateSearch: (search): { replace?: string } => (typeof search["replace"] === "string" && search["replace"] ? { replace: search["replace"] } : {}),
  head: () => ({
    meta: [
      { title: "Wardrobe: Wardrobe Whisper" },
      {
        name: "description",
        content: "Your clothing collection, presented as polished catalogue flat-lays with filter, edit and photo enhance controls.",
      },
      { property: "og:title", content: "Wardrobe: Wardrobe Whisper" },
      {
        property: "og:description",
        content: "Your clothing collection, presented as polished catalogue flat-lays with filter, edit and photo enhance controls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WardrobePage,
});

const CATEGORIES: Category[] = ["top", "tunic", "bottom", "dress", "layer", "accessory", "footwear"];
const SEASONS: Season[] = ["all", "warm", "mild", "cold"];
const FORMALITIES: Formality[] = ["casual", "smart-casual", "polished"];

function WardrobePage() {
  const { items, ready, readOnly, userId, addItem, addItems, updateItem, removeItem, resetToSeed, toggleFavorite } = useWardrobe();
  const { replace: replaceId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [category, setCategory] = useState<Category | "all">("all");
  const [season, setSeason] = useState<Season | "any">("any");
  const [formality, setFormality] = useState<Formality | "any">("any");
  const [color, setColor] = useState("");
  const [favOnly, setFavOnly] = useState(false);
  const { palette } = useSavedPalette();
  const [paletteFilter, setPaletteFilter] = useState<PaletteBadge | "any">("any");
  const badges = useMemo(
    () => new Map(palette ? items.map((it) => [it.id, paletteBadge(it.colorHex, palette)] as const) : []),
    [items, palette],
  );
  const [editItem, setEditItem] = useState<WardrobeItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [basicsOpen, setBasicsOpen] = useState(false);
  const [replacing, setReplacing] = useState(false);

  // "Add photo" on a suggested outfit lands here with the starter piece to replace.
  const handledReplace = useRef<string | null>(null);
  useEffect(() => {
    if (!ready || !replaceId || handledReplace.current === replaceId) return;
    handledReplace.current = replaceId;
    const target = items.find((it) => it.id === replaceId);
    if (target?.starter && canEditItem(userId, target)) { setReplacing(true); setEditItem(target); }
    void navigate({ to: ".", search: {}, replace: true });
  }, [ready, replaceId, items, userId, navigate]);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (favOnly && !it.favorite) return false;
      if (category !== "all" && it.category !== category) return false;
      if (season !== "any" && it.season !== season) return false;
      if (formality !== "any" && it.formality !== formality) return false;
      if (color && !it.color.toLowerCase().includes(color.toLowerCase())) return false;
      if (palette && paletteFilter !== "any" && badges.get(it.id) !== paletteFilter) return false;
      return true;
    });
  }, [items, favOnly, category, season, formality, color, palette, paletteFilter, badges]);

  return (
    <AppShell>
      <Toaster />
      <StarterOnboarding />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            The visual centre
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">Wardrobe</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} pieces, each shot as a polished flat-lay.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Dialog open={basicsOpen} onOpenChange={setBasicsOpen}>
            <DialogTrigger asChild>
              <Button disabled={!ready}>
                <Shirt className="mr-2 h-4 w-4" /> Quick start
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[92vh] overflow-y-auto pb-0 sm:max-w-3xl">
              <DialogHeader>
                <DialogTitle className="font-serif text-2xl">Start with the basics</DialogTitle>
                <DialogDescription>Tick the pieces you own. Each one joins your wardrobe as a drawing you can swap for your own photo later.</DialogDescription>
              </DialogHeader>
              <StarterPicker
                items={items}
                onAdd={(added) => {
                  try { addItems(added); } catch { toast("Your basics could not be saved. Please try again."); return; }
                  setBasicsOpen(false);
                  toast(`Added ${added.length} ${added.length === 1 ? "piece" : "pieces"} to your wardrobe.`);
                }}
              />
            </DialogContent>
          </Dialog>
          <Button variant="outline" asChild>
            <Link to="/colour-palette">
              <Palette className="mr-2 h-4 w-4" /> Colour quiz
            </Link>
          </Button>
          {!readOnly && <>
            <Button variant="ghost" onClick={() => { resetToSeed(); toast("Wardrobe reset to sample items."); }}>
              <RotateCcw className="mr-2 h-4 w-4" /> Reset
            </Button>
            <Dialog open={addOpen} onOpenChange={setAddOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" /> Add item
                </Button>
              </DialogTrigger>
              <ItemDialog
                onSubmit={(item) => {
                  addItem(item);
                  setAddOpen(false);
                  toast(`Added "${item.name}".`);
                }}
                onClose={() => setAddOpen(false)}
              />
            </Dialog>
          </>}
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <FilterSelect
          label="Category"
          value={category}
          onChange={(v) => setCategory(v as Category | "all")}
          options={["all", ...CATEGORIES]}
        />
        <FilterSelect
          label="Season"
          value={season}
          onChange={(v) => setSeason(v as Season | "any")}
          options={["any", ...SEASONS]}
        />
        <FilterSelect
          label="Formality"
          value={formality}
          onChange={(v) => setFormality(v as Formality | "any")}
          options={["any", ...FORMALITIES]}
        />
        <div>
          <Label className="mb-1 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
            Colour
          </Label>
          <Input placeholder="e.g. burgundy" value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
        {palette && (
          <div className="col-span-2 sm:col-span-4">
            <Label className="mb-1 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
              My palette: {palette.name}
            </Label>
            <div role="group" aria-label="Filter by palette badge" className="flex flex-wrap gap-2">
              {(["any", "in", "neutral", "away"] as const).map((option) => (
                <Button
                  key={option}
                  size="sm"
                  variant={paletteFilter === option ? "secondary" : "outline"}
                  aria-pressed={paletteFilter === option}
                  onClick={() => setPaletteFilter(option)}
                >
                  {option === "any" ? "All pieces" : BADGE_LABELS[option]}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <WardrobeExport items={items} />
        <Button
          variant={favOnly ? "default" : "outline"}
          onClick={() => setFavOnly((v) => !v)}
        >
          <Heart className={`mr-2 h-4 w-4 ${favOnly ? "fill-current" : ""}`} />
          Favourites
        </Button>
      </div>

      {/* Grid */}
      {!ready ? null : filtered.length === 0 ? (
        <div className="mt-10 card-elevated p-10 text-center">
          <div className="font-serif text-xl">Nothing matches those filters</div>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            Try loosening a filter, or add a new piece to fill the gap.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {filtered.map((it) => (
            <div key={it.id} className="card-elevated card-elevated-hover overflow-hidden">
              <div className="relative">
                <GarmentVisual item={it} />
                {!readOnly && <button
                  type="button"
                  aria-label={it.favorite ? "Remove from favourites" : "Add to favourites"}
                  onClick={() => toggleFavorite(it.id)}
                  className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-background/85 backdrop-blur border border-border shadow-soft hover:bg-background"
                >
                  <Heart className={`h-4 w-4 ${it.favorite ? "fill-rose-500 text-rose-500" : "text-foreground/70"}`} />
                </button>}
              </div>
              <div className="space-y-2 p-3">
                <div>
                  <div className="line-clamp-1 text-sm font-medium">{it.name}</div>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {it.category} · {it.color}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  {badges.get(it.id) && (
                    <Badge variant={badges.get(it.id) === "in" ? "default" : "secondary"} className="text-[10px]">
                      {BADGE_LABELS[badges.get(it.id) ?? "neutral"]}
                    </Badge>
                  )}
                  <Badge variant="outline" className="text-[10px]">{it.formality}</Badge>
                  <Badge variant="outline" className="text-[10px]">{it.season}</Badge>
                  {it.pattern !== "solid" && (
                    <Badge variant="secondary" className="text-[10px]">{it.pattern}</Badge>
                  )}
                </div>
                {it.starter && canEditItem(userId, it) && (
                  <Button size="sm" variant="outline" className="w-full text-xs" onClick={() => { setReplacing(true); setEditItem(it); }}>
                    <Camera className="mr-1 h-3.5 w-3.5" /> Replace with my photo
                  </Button>
                )}
                {canEditItem(userId, it) && <div className="flex items-center justify-between pt-1">
                  <Button size="sm" variant="ghost" onClick={() => { setReplacing(false); setEditItem(it); }}>
                    <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label={`Delete ${it.name}`}
                    onClick={() => {
                      removeItem(it.id);
                      toast(`Removed "${it.name}".`);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        {editItem && (
          <ItemDialog
            key={`${editItem.id}-${replacing}`}
            initial={editItem}
            replacing={replacing}
            onSubmit={(next) => {
              try { updateItem(editItem.id, next); } catch { toast("That change could not be saved. Sign in to keep your photos safely."); return; }
              setEditItem(null);
              toast(replacing ? "Your photo has replaced the drawing." : "Updated.");
            }}
            onClose={() => setEditItem(null)}
          />
        )}
      </Dialog>
    </AppShell>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <Label className="mb-1 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((o) => (
            <SelectItem key={o} value={o}>
              {o}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

interface EnhanceOpts {
  autoCrop: boolean;
  removeBg: boolean;
  straighten: boolean;
  brighten: boolean;
  smoothWrinkles: boolean;
}

const DEFAULT_OPTS: EnhanceOpts = {
  autoCrop: true,
  removeBg: true,
  straighten: true,
  brighten: true,
  smoothWrinkles: true,
};

function ItemDialog({
  initial,
  replacing = false,
  onSubmit,
  onClose,
}: {
  initial?: WardrobeItem;
  /** "Replace with my photo": the saved piece must carry a cleaned-up photo. */
  replacing?: boolean;
  onSubmit: (i: WardrobeItem) => void;
  onClose: () => void;
}) {
  const [cut, setCut] = useState(initial?.cut);
  const isStarter = Boolean(initial?.starter);
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "top");
  const [color, setColor] = useState(initial?.color ?? "");
  const [colorHex, setColorHex] = useState(initial?.colorHex ?? "#3b3b3b");
  const [pattern, setPattern] = useState<Pattern>(initial?.pattern ?? "solid");
  const [season, setSeason] = useState<Season>(initial?.season ?? "all");
  const [warmth, setWarmth] = useState<Warmth>(initial?.warmth ?? "medium");
  const [formality, setFormality] = useState<Formality>(initial?.formality ?? "smart-casual");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [originalImageUrl, setOriginalImageUrl] = useState<string | undefined>(initial?.originalImageUrl);
  const [imageUrl, setImageUrl] = useState<string | undefined>(initial?.imageUrl);
  const [opts, setOpts] = useState<EnhanceOpts>(DEFAULT_OPTS);
  const [enhancing, setEnhancing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 6_000_000) {
      setError("Image is over 6 MB. Try a smaller version.");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      setOriginalImageUrl(url);
      // Clear old enhanced preview so it's obvious we need to re-enhance
      setImageUrl(undefined);
    };
    reader.readAsDataURL(f);
  };

  const runEnhance = async () => {
    if (!originalImageUrl) return;
    setEnhancing(true);
    setError(null);
    try {
      const res = await fetch("/api/enhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: originalImageUrl, opts }),
      });
      const data = (await res.json().catch(() => ({}))) as { image?: string; error?: string };
      if (!res.ok || !data.image) {
        setError(data.error ?? "Enhance failed. Please try again.");
        return;
      }
      setImageUrl(data.image);
      toast("Flat-lay ready.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setEnhancing(false);
    }
  };

  const submit = () => {
    if (!name.trim()) return setError("Give this piece a name.");
    if (!color.trim()) return setError("Add a colour so filters work.");
    if (replacing && !imageUrl) return setError(originalImageUrl ? "Press Enhance to clean up your photo, then save." : "Upload your photo first, or press Cancel to keep the drawing.");
    setError(null);
    onSubmit({
      id: initial?.id ?? `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      category,
      color: color.trim(),
      colorHex,
      pattern,
      season,
      warmth,
      formality,
      notes: notes.trim() || undefined,
      imageUrl,
      originalImageUrl,
      imageStoragePath: imageUrl === initial?.imageUrl ? initial?.imageStoragePath : undefined,
      originalStoragePath: originalImageUrl === initial?.originalImageUrl ? initial?.originalStoragePath : undefined,
      ...(initial?.favorite !== undefined ? { favorite: initial.favorite } : {}),
      ...(isStarter ? { starter: staysStarter(true, imageUrl) } : {}),
      ...(cut ? { cut } : {}),
      ...(starterCut(cut) ? { garmentType: starterCut(cut)?.type ?? "" } : {}),
      createdAt: initial?.createdAt ?? Date.now(),
    });
  };

  return (
    <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
      <DialogHeader>
        <DialogTitle className="font-serif text-2xl">
          {replacing ? "Replace with my photo" : initial ? "Edit piece" : "Add a piece"}
        </DialogTitle>
        {replacing && <DialogDescription>Upload your photo and press Enhance. The category and colour below start as they are now, and the Starter badge comes off when you save.</DialogDescription>}
      </DialogHeader>

      <div className="space-y-5">
        {/* Enhance flow: original → enhanced */}
        <div className="rounded-2xl border border-border bg-muted/40 p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground">
                Photo studio
              </div>
              <div className="font-serif text-base">
                Original photo → enhanced flat-lay
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <PreviewSlot
              label="Original"
              image={originalImageUrl}
              placeholder="Upload a photo"
              action={
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs hover:border-foreground/40">
                  <Upload className="h-3.5 w-3.5" />
                  {originalImageUrl ? "Replace" : "Upload"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(e.target.files?.[0])}
                  />
                </label>
              }
            />
            <PreviewSlot
              label="Enhanced flat-lay"
              image={imageUrl}
              placeholder={originalImageUrl ? "Ready to enhance" : "Upload a photo first"}
              loading={enhancing}
              action={
                originalImageUrl ? (
                  <Button
                    size="sm"
                    variant="secondary"
                    className="mt-2"
                    disabled={enhancing}
                    onClick={runEnhance}
                  >
                    {enhancing ? (
                      <><Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> Working…</>
                    ) : imageUrl ? (
                      <><RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Re-run</>
                    ) : (
                      <><Sparkles className="mr-1.5 h-3.5 w-3.5" /> Enhance</>
                    )}
                  </Button>
                ) : null
              }
            />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-5">
            <ToggleRow label="Auto-crop" checked={opts.autoCrop} onChange={(v) => setOpts({ ...opts, autoCrop: v })} />
            <ToggleRow label="Remove background" checked={opts.removeBg} onChange={(v) => setOpts({ ...opts, removeBg: v })} />
            <ToggleRow label="Straighten" checked={opts.straighten} onChange={(v) => setOpts({ ...opts, straighten: v })} />
            <ToggleRow label="Brighten" checked={opts.brighten} onChange={(v) => setOpts({ ...opts, brighten: v })} />
            <ToggleRow label="Smooth wrinkles" checked={opts.smoothWrinkles} onChange={(v) => setOpts({ ...opts, smoothWrinkles: v })} />
          </div>
        </div>

        {isStarter && (
          <Field label="Cut">
            <Select
              value={cut ?? ""}
              onValueChange={(next) => {
                const previous = starterCut(cut);
                const chosen = starterCut(next);
                if (!chosen) return;
                // Keep a name she typed herself; refresh one that still matches the old cut.
                if (!previous || name.trim() === starterName(previous, color)) setName(starterName(chosen, color));
                setCut(next);
                setCategory(chosen.category);
              }}
            >
              <SelectTrigger aria-label="Cut"><SelectValue placeholder="Choose a cut" /></SelectTrigger>
              <SelectContent>
                {STARTER_CUTS.map((entry) => <SelectItem key={entry.id} value={entry.id}>{entry.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        )}

        <Field label="Name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cream silk blouse" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Category">
            <Select value={category} onValueChange={(v) => setCategory(v as Category)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Pattern">
            <Select value={pattern} onValueChange={(v) => setPattern(v as Pattern)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="solid">solid</SelectItem>
                <SelectItem value="print">print</SelectItem>
                <SelectItem value="textured">textured</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Colour name">
            <Input value={color} onChange={(e) => setColor(e.target.value)} placeholder="black" />
          </Field>
          <Field label="Colour swatch">
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={colorHex}
                onChange={(e) => setColorHex(e.target.value)}
                className="h-10 w-14 cursor-pointer rounded border border-border bg-background"
              />
              <Input value={colorHex} onChange={(e) => setColorHex(e.target.value)} />
            </div>
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Field label="Season">
            <Select value={season} onValueChange={(v) => setSeason(v as Season)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {SEASONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Warmth">
            <Select value={warmth} onValueChange={(v) => setWarmth(v as Warmth)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="light">light</SelectItem>
                <SelectItem value="medium">medium</SelectItem>
                <SelectItem value="warm">warm</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Formality">
            <Select value={formality} onValueChange={(v) => setFormality(v as Formality)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {FORMALITIES.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field label="Notes">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything worth remembering: fit, pairings, quirks." />
        </Field>

        {error && <div className="text-sm text-destructive">{error}</div>}
      </div>

      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button onClick={submit}>{initial ? "Save changes" : "Add to wardrobe"}</Button>
      </DialogFooter>
    </DialogContent>
  );
}

function PreviewSlot({
  label,
  image,
  placeholder,
  action,
  loading,
}: {
  label: string;
  image?: string;
  placeholder: string;
  action?: React.ReactNode;
  loading?: boolean;
}) {
  return (
    <div>
      <div className="mb-1 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-border bg-[oklch(0.965_0.012_85)]">
        {image ? (
          <img src={image} alt={label} className="absolute inset-0 h-full w-full object-contain p-2" />
        ) : (
          <div className="absolute inset-0 grid place-items-center px-3 text-center text-xs text-muted-foreground">
            {placeholder}
          </div>
        )}
        {loading && (
          <div className="absolute inset-0 grid place-items-center bg-background/70 backdrop-blur-sm">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>
      {action}
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-2 rounded-lg bg-background/60 px-2 py-1.5 text-xs">
      <span className="text-foreground/80">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="mb-1 block text-xs uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}
