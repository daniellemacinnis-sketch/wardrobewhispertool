import { createFileRoute } from '@tanstack/react-router';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { InspirationBoard } from '@/components/wardrobe/InspirationBoard';
import { Toaster } from '@/components/ui/sonner';
import { pageMeta } from '@/lib/wardrobe/meta';
export const Route=createFileRoute('/pinterest')({head:()=>pageMeta('Pinterest inspiration','Collect Pinterest pins, boards and style notes in your private inspiration collections.'),component:Page});
function Page(){return <AppShell><Toaster/><ToolHeader title="Pinterest inspiration" subtitle="Designers, textures and outfits worth keeping."/><InspirationBoard provider="pinterest"/></AppShell>}