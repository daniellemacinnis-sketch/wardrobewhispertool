import { createFileRoute } from '@tanstack/react-router';
import { AppShell } from '@/components/wardrobe/AppShell';
import { ToolHeader } from '@/components/wardrobe/ToolHeader';
import { InspirationBoard } from '@/components/wardrobe/InspirationBoard';
import { Toaster } from '@/components/ui/sonner';
import { pageMeta } from '@/lib/wardrobe/meta';
export const Route=createFileRoute('/instagram')({head:()=>pageMeta('Fashion feed','Save fashion accounts and Instagram post links with your own commentary.'),component:Page});
function Page(){return <AppShell><Toaster/><ToolHeader title="Fashion feed" subtitle="Your saved accounts and posts, with your own perspective."/><InspirationBoard provider="instagram"/></AppShell>}