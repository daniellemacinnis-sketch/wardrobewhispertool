import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Trash2, Pencil, RotateCcw, Upload } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/wardrobe/AppShell";
import { GarmentVisual } from "@/components/wardrobe/GarmentVisual";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { useWardrobe } from "@/lib/wardrobe/store";
import type {
  Category,
  Formality,
  Pattern,
  Season,
  WardrobeItem,
  Warmth,
} from "@/lib/wardrobe/types";

export const Route = createFileRoute("/wardrobe")({
  head: () => ({
    meta: [
      { title: "Your wardrobe — Wardrobe Whisper" },
      {
        name: "description",
        content: "Catalogue every piece with tags for category, colour, season and formality.",
      },
      { property: "og:title", content: "Your wardrobe — Wardrobe Whisper" },
      {
        property: "og:description",
        content: "Catalogue every piece with tags for category, colour, season and formality.",
      },
    ],
  }),
  component: WardrobePage,
});

const CATEGORIES: Category[] = ["top", "bottom", "dress", "layer", "accessory", "footwear"];
const SEASONS: Season[] = ["all", "warm", "mild", "cold"];
const FORMALITIES: Formality[] = ["casual", "smart-casual", "polished"];

function WardrobePage() {
  const { items, ready, addItem, updateItem, removeItem, resetToSeed } = useWardrobe();
  const [category, setCategory] = useState<Category | "all">("all");
  const [season, setSeason] = useState<Season | "any">("any");
  const [formality, setFormality] = useState<Formality | "any">("any");
  const [color, setColor] = useState("");
  const [editItem, setEditItem] = useState<WardrobeItem | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const filtered = useMemo(() => {
    return items.filter((it) => {
      if (category !== "all" && it.category !== category) return false;
      if (season !== "any" && it.season !== season) return false;
      if (formality !== "any" && it.formality !== formality) return false;
      if (color && !it.color.toLowerCase().includes(color.toLowerCase())) return false;
      return true;
    });
  }, [items, category, season, formality, color]);

  return (
    <AppShell>
      <Toaster />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl sm:text-4xl">Your wardrobe</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {items.length} pieces catalogued.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => { resetToSeed(); toast("Wardrobe reset to sample items."); }}>
            <RotateCcw className="mr-2 h-4 w-4" /> Reset samples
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
          <Input placeholder="e.g. black" value={color} onChange={(e) => setColor(e.target.value)} />
        </div>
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
              <GarmentVisual item={it} />
              <div className="space-y-2 p-3">
                <div>
                  <div className="line-clamp-1 text-sm font-medium">{it.name}</div>
                  <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                    {it.category} · {it.color}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Badge variant="outline" className="text-[10px]">{it.formality}</Badge>
                  <Badge variant="outline" className="text-[10px]">{it.season}</Badge>
                  {it.pattern !== "solid" && (
                    <Badge variant="secondary" className="text-[10px]">{it.pattern}</Badge>
                  )}
                </div>
                <div className="flex items-center justify-between pt-1">
                  <Button size="sm" variant="ghost" onClick={() => setEditItem(it)}>
                    <Pencil className="mr-1 h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      removeItem(it.id);
                      toast(`Removed "${it.name}".`);
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!editItem} onOpenChange={(o) => !o && setEditItem(null)}>
        {editItem && (
          <ItemDialog
            initial={editItem}
            onSubmit={(next) => {
              updateItem(editItem.id, next);
              setEditItem(null);
              toast("Updated.");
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

function ItemDialog({
  initial,
  onSubmit,
  onClose,
}: {
  initial?: WardrobeItem;
  onSubmit: (i: WardrobeItem) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState<Category>(initial?.category ?? "top");
  const [color, setColor] = useState(initial?.color ?? "");
  const [colorHex, setColorHex] = useState(initial?.colorHex ?? "#3b3b3b");
  const [pattern, setPattern] = useState<Pattern>(initial?.pattern ?? "solid");
  const [season, setSeason] = useState<Season>(initial?.season ?? "all");
  const [warmth, setWarmth] = useState<Warmth>(initial?.warmth ?? "medium");
  const [formality, setFormality] = useState<Formality>(initial?.formality ?? "smart-casual");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [imageUrl, setImageUrl] = useState<string | undefined>(initial?.imageUrl);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2_500_000) {
      setError("Image is over 2.5 MB — try a smaller version.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setImageUrl(reader.result as string);
    reader.readAsDataURL(f);
  };

  const submit = () => {
    if (!name.trim()) return setError("Give this piece a name.");
    if (!color.trim()) return setError("Add a colour so filters work.");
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
      createdAt: initial?.createdAt ?? Date.now(),
    });
  };

  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
      <DialogHeader>
        <DialogTitle className="font-serif text-2xl">
          {initial ? "Edit piece" : "Add a piece"}
        </DialogTitle>
      </DialogHeader>

      <div className="space-y-4">
        <div>
          <Label>Photo (optional)</Label>
          <label className="mt-1 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground hover:border-foreground/50">
            <Upload className="h-4 w-4" />
            {imageUrl ? "Replace photo" : "Upload a photo"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
          </label>
          {imageUrl && (
            <img
              src={imageUrl}
              alt=""
              className="mt-2 h-32 w-full rounded-lg object-cover"
            />
          )}
        </div>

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
          <Textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Anything worth remembering — fit, pairings, quirks." />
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
