import { useMemo, useState } from "react";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Sparkles, RefreshCcw, X, GripVertical } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GarmentVisual } from "./GarmentVisual";
import { SampleTag } from "./SampleLabels";
import { SampleOutfitNudge } from "./SampleOutfitNudge";
import { generateOutfit } from "@/lib/wardrobe/generator";
import {
  useWardrobe,
  usePreferences,
  useWeekPlan,
  getRecentWornSignatures,
  recordFirstOutfit,
} from "@/lib/wardrobe/store";
import {
  addDays,
  DAY_LABELS,
  startOfWeekMon,
  toISODate,
} from "@/lib/wardrobe/date";
import type { Mood, Occasion, Outfit, WardrobeItem, Weather } from "@/lib/wardrobe/types";

interface Props {
  occasion: Occasion;
  weather: Weather;
  mood: Mood;
  preferNearFace?: Set<string> | undefined;
}

export function WeekPlanner({ occasion, weather, mood, preferNearFace }: Props) {
  const { items } = useWardrobe();
  const { prefs } = usePreferences();
  const { plans, setPlan, clearPlan, swapPlans } = useWeekPlan();

  const [weekStart, setWeekStart] = useState(() => startOfWeekMon(new Date()));
  const [dragFrom, setDragFrom] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<string | null>(null);

  const itemsById = useMemo(
    () => Object.fromEntries(items.map((i) => [i.id, i])),
    [items],
  );

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const todayISO = toISODate(new Date());

  const generateFor = (iso: string) => {
    const avoid = getRecentWornSignatures(7);
    // also avoid signatures already in the week plan
    Object.values(plans).forEach((o) => {
      if (o) avoid.add([...o.itemIds].sort().join("|"));
    });
    const outfit = generateOutfit({
      items,
      occasion,
      weather,
      mood,
      prefs,
      avoidSignatures: avoid,
      preferNearFace,
      seed: Math.floor(Math.random() * 1e9),
    });
    if (!outfit) {
      toast("Not enough items to build that outfit yet.");
      return;
    }
    setPlan(iso, outfit);
    recordFirstOutfit();
  };

  const weekLabel = `${weekStart.toLocaleDateString(undefined, { month: "short", day: "numeric" })} to ${addDays(weekStart, 6).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={() => setWeekStart(addDays(weekStart, -7))}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Week of</div>
          <div className="font-serif text-lg">{weekLabel}</div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => setWeekStart(addDays(weekStart, 7))}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center justify-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setWeekStart(startOfWeekMon(new Date()))}
        >
          This week
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((date, i) => {
          const iso = toISODate(date);
          const plan = plans[iso];
          const isToday = iso === todayISO;
          const isDropTarget = dragOver === iso && dragFrom && dragFrom !== iso;

          return (
            <div
              key={iso}
              onDragOver={(e) => {
                if (dragFrom) {
                  e.preventDefault();
                  setDragOver(iso);
                }
              }}
              onDragLeave={() => setDragOver((cur) => (cur === iso ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                if (dragFrom && dragFrom !== iso) swapPlans(dragFrom, iso);
                setDragFrom(null);
                setDragOver(null);
              }}
              className={cn(
                "card-elevated flex min-h-[220px] flex-col p-3 transition-all",
                isToday && "ring-2 ring-primary/40",
                isDropTarget && "ring-2 ring-primary scale-[1.01]",
              )}
            >
              <div className="mb-2 flex items-baseline justify-between">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    {DAY_LABELS[i]}
                  </div>
                  <div className={cn("font-serif text-xl leading-none", isToday && "text-primary")}>
                    {date.getDate()}
                  </div>
                </div>
                {plan && (
                  <button
                    type="button"
                    onClick={() => clearPlan(iso)}
                    className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Clear plan"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {plan ? (
                <div
                  draggable
                  onDragStart={() => setDragFrom(iso)}
                  onDragEnd={() => {
                    setDragFrom(null);
                    setDragOver(null);
                  }}
                  className="flex flex-1 cursor-grab flex-col gap-2 active:cursor-grabbing"
                >
                  <CompactOutfit outfit={plan} itemsById={itemsById} />
                  <div className="mt-auto flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground">
                      <GripVertical className="h-3 w-3" /> Drag to swap
                    </span>
                    <button
                      type="button"
                      onClick={() => generateFor(iso)}
                      className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-[11px] text-foreground/80 hover:border-foreground/40"
                    >
                      <RefreshCcw className="h-3 w-3" /> Shuffle
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => generateFor(iso)}
                  className="group flex flex-1 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
                >
                  <Sparkles className="h-5 w-5 opacity-70 group-hover:opacity-100" />
                  <span className="text-xs">Plan a look</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CompactOutfit({
  outfit,
  itemsById,
}: {
  outfit: Outfit;
  itemsById: Record<string, WardrobeItem>;
}) {
  const pieces = outfit.itemIds.map((id) => itemsById[id]).filter(Boolean);
  const hero = pieces.find((i) => i.category === "dress" || i.category === "tunic" || i.category === "top" || i.category === "layer") ?? pieces[0];
  const rest = pieces.filter((i) => i !== hero).slice(0, 3);

  return (
    <div className="space-y-2">
      <SampleTag itemIds={outfit.itemIds} className="text-[10px]" />
      {hero && (
        <div className="overflow-hidden rounded-md bg-[oklch(0.965_0.012_85)]">
          <GarmentVisual item={hero} frame="flat" />
        </div>
      )}
      {rest.length > 0 && (
        <div className="grid grid-cols-3 gap-1">
          {rest.map((it) => (
            <div key={it.id} className="overflow-hidden rounded bg-[oklch(0.965_0.012_85)]">
              <GarmentVisual item={it} frame="flat" />
            </div>
          ))}
        </div>
      )}
      <div className="line-clamp-1 font-serif text-sm leading-tight">{hero?.name}</div>
      <SampleOutfitNudge itemIds={outfit.itemIds} />
    </div>
  );
}
