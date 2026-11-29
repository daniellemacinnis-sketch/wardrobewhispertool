import type { WardrobeItem } from '@/lib/wardrobe/types';
import { GarmentVisual } from './GarmentVisual';

export function OutfitArrangement({ items }: { items: WardrobeItem[] }) {
  const main = items.filter(item => ['top', 'tunic', 'dress', 'bottom'].includes(item.category));
  const side = items.filter(item => !main.includes(item));
  return <div className="relative aspect-[4/5] w-full bg-background" aria-label="Outfit arrangement">
    {items.map(item => {
      const primary = main.includes(item);
      const group = primary ? main : side;
      const index = group.indexOf(item);
      const count = Math.max(group.length, 1);
      return <div key={item.id} data-export-piece className="absolute" style={{ left: primary ? '0%' : '56%', top: `${index * 100 / count}%`, width: primary ? '56%' : '44%', height: `${100 / count}%` }}>
        <GarmentVisual item={item} showLabel={false} frame="flat" className="h-full aspect-auto rounded-none bg-transparent [&_img]:p-0" />
      </div>;
    })}
  </div>;
}