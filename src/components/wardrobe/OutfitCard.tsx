import type { Outfit, WardrobeItem } from "@/lib/wardrobe/types";
import { GarmentVisual } from "./GarmentVisual";
import { Badge } from "@/components/ui/badge";
import { SampleTag } from "./SampleLabels";
import { SampleOutfitNudge } from "./SampleOutfitNudge";

const CATEGORY_LABEL: Record<string, string> = {
  top: "Top",
  tunic: "Tunic",
  bottom: "Bottom",
  dress: "Dress",
  layer: "Third piece",
  accessory: "Accessory",
  footwear: "Footwear",
};

/**
 * Editorial outfit board — hero garment on the left, remaining pieces stacked.
 * Uses the enhanced flat-lay images when the wardrobe items have them.
 */
export function OutfitCard({
  outfit,
  itemsById,
}: {
  outfit: Outfit;
  itemsById: Record<string, WardrobeItem>;
}) {
  const items = outfit.itemIds.map((id) => itemsById[id]).filter(Boolean);
  const hero = items.find((i) => i.category === "dress" || i.category === "tunic" || i.category === "top" || i.category === "layer") ?? items[0];
  const rest = items.filter((i) => i !== hero);

  return (
    <div className="space-y-3">
    <article className="card-elevated overflow-hidden">
      <div className="grid gap-0 md:grid-cols-[1.4fr_1fr]">
        {/* Hero panel */}
        <div className="relative border-b border-border/60 bg-[oklch(0.965_0.012_85)] p-4 sm:p-6 md:border-b-0 md:border-r">
          <div className="mb-3 flex flex-wrap items-center gap-1.5">
            <SampleTag itemIds={outfit.itemIds} className="text-[10px]" />
            {outfit.occasion && <Badge>{outfit.occasion}</Badge>}
            {outfit.weather && <Badge variant="outline">{outfit.weather}</Badge>}
            {outfit.mood && <Badge variant="outline">{outfit.mood}</Badge>}
          </div>
          <div className="mx-auto max-w-[360px]">
            {hero && <GarmentVisual item={hero} frame="warm" />}
          </div>
          <div className="mt-3 text-center">
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {hero && (CATEGORY_LABEL[hero.category] ?? hero.category)}
            </div>
            <div className="mt-0.5 font-serif text-lg leading-tight">{hero?.name}</div>
          </div>
        </div>

        {/* Companion grid */}
        <div className="flex flex-col justify-between p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-3">
            {rest.map((it) => (
              <div key={it.id}>
                <GarmentVisual item={it} frame="flat" />
                <div className="mt-1.5 px-0.5">
                  <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {CATEGORY_LABEL[it.category] ?? it.category}
                  </div>
                  <div className="line-clamp-2 text-sm font-medium leading-tight">
                    {it.name}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[15px] leading-relaxed text-foreground/85">
            {outfit.rationale}
          </p>
        </div>
      </div>
    </article>
    <SampleOutfitNudge itemIds={outfit.itemIds} />
    </div>
  );
}
