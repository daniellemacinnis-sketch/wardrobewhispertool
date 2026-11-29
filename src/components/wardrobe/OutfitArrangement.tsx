import type { WardrobeItem } from '@/lib/wardrobe/types';
import { OutfitPiece } from './OutfitPiece';

export function OutfitArrangement({ items }: { items: WardrobeItem[] }) {
  const slots = items.map(item => {
    const name = item.name.toLowerCase();
    let box = { left: 73, top: 53, width: 23, height: 22, depth: 6 };
    if (item.category === 'bottom') box = { left: 27, top: 39, width: 46, height: 48, depth: 0 };
    if (item.category === 'top') box = { left: 18, top: 15, width: 64, height: 37, depth: 1 };
    if (item.category === 'tunic' || item.category === 'dress') box = { left: 20, top: 15, width: 60, height: item.category === 'dress' ? 66 : 47, depth: 2 };
    if (item.category === 'layer') box = { left: 43, top: 17, width: 53, height: 44, depth: 3 };
    if (item.category === 'footwear') box = { left: 30, top: 84, width: 40, height: 14, depth: 4 };
    if (item.category === 'accessory') {
      if (/earring/.test(name)) box = { left: 33, top: 1, width: 34, height: 11, depth: 5 };
      else if (/scarf|snood|necklace/.test(name)) box = { left: 39, top: 14, width: 22, height: 20, depth: 7 };
      else if (/brooch|pin/.test(name)) box = { left: 57, top: 24, width: 8, height: 8, depth: 8 };
      else if (/hat|beanie/.test(name)) box = { left: 40, top: 0, width: 20, height: 13, depth: 5 };
      else if (/belt/.test(name)) box = { left: 29, top: 44, width: 42, height: 9, depth: 8 };
    }
    return { item, ...box };
  }).sort((a, b) => a.depth - b.depth);
  return <div className="relative isolate aspect-[4/5] w-full bg-background" aria-label="Outfit arrangement">
    {slots.map(({ item, left, top, width, height }) => {
      return <div key={item.id} data-export-piece data-piece-id={item.id} className="absolute" style={{ left: `${left}%`, top: `${top}%`, width: `${width}%`, height: `${height}%` }}>
        <OutfitPiece item={item} />
      </div>;
    })}
  </div>;
}