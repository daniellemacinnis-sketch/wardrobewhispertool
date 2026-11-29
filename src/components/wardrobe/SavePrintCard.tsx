import { Printer } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useToolState,type PrintCard } from '@/lib/wardrobe/tools';
import type { Outfit } from '@/lib/wardrobe/types';
export function SavePrintCard({outfit}:{outfit:Outfit}){
 const [cards,setCards]=useToolState<PrintCard[]>('ww:print-cards:v1',[]);
 return <Button size="sm" variant="outline" onClick={()=>{if(cards.some(c=>c.id===outfit.id)){toast('Already in your A5 cards.');return;}setCards([{id:outfit.id,title:`${outfit.occasion??'Favourite'} outfit`,itemIds:outfit.itemIds,rationale:outfit.rationale},...cards]);toast.success('Saved to A5 outfit cards.');}}><Printer className="h-4 w-4"/>Save A5 card</Button>;
}