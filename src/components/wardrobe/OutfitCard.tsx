import type { Outfit, WardrobeItem } from "@/lib/wardrobe/types";
import { GarmentVisual } from "./GarmentVisual";
import { Badge } from "@/components/ui/badge";

const CATEGORY_LABEL: Record<string, string> = {
  top: "Top",
  bottom: "Bottom",
  dress: "Dress",
  layer: "Third piece",
  accessory: "Scarf / accessory",
  footwear: "Footwear",
};

export function OutfitCard({
  outfit,
  itemsById,
}: {
  outfit: Outfit;
  itemsById: Record<string, WardrobeItem>;
}) {
  const items = outfit.itemIds.map((id) => itemsById[id]).filter(Boolean);
  return (
    <div className="card-elevated overflow-hidden">
      <div className="grid grid-cols-2 gap-2 bg-muted/40 p-2 sm:grid-cols-3 md:grid-cols-5">
        {items.map((it) => (
          <div key={it.id} className="space-y-1.5">
            <GarmentVisual item={it} />
            <div className="px-1">
              <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {CATEGORY_LABEL[it.category] ?? it.category}
              </div>
              <div className="line-clamp-2 text-sm font-medium">{it.name}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3 p-5">
        <div className="flex flex-wrap gap-1.5">
          {outfit.occasion && <Badge variant="secondary">{outfit.occasion}</Badge>}
          {outfit.weather && <Badge variant="outline">{outfit.weather}</Badge>}
          {outfit.mood && <Badge variant="outline">{outfit.mood}</Badge>}
        </div>
        <p className="text-[15px] leading-relaxed text-foreground/85">{outfit.rationale}</p>
      </div>
    </div>
  );
}
