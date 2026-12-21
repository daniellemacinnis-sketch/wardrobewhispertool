import { createFileRoute, Link } from '@tanstack/react-router';
import { ShoppingBag, Pin, Camera, Printer, Palette, ArrowUpRight, Globe, Sparkles, SwatchBook } from 'lucide-react';
import { AppShell } from '@/components/wardrobe/AppShell';
import { Button } from '@/components/ui/button';
import { pageMeta } from '@/lib/wardrobe/meta';
const tools = [
  {to:'/quiz',title:'Style quiz',description:'Your instincts. Your style. Your next outfit.',icon:Sparkles},
  {to:'/shopping',title:'Missing pieces',description:'Find the gaps. Shop closer to home.',icon:ShoppingBag},
  {to:'/pinterest',title:'Pinterest inspiration',description:'A home for pins, designers and ideas.',icon:Pin},
  {to:'/instagram',title:'Fashion feed',description:'Keep the accounts and posts you love.',icon:Camera},
  {to:'/cards',title:'A5 outfit cards',description:'Favourite looks, ready for paper.',icon:Printer},
  {to:'/style',title:'Style picker',description:'Ten directions. One wardrobe that feels like you.',icon:Palette},
  {to:'/colour-palette',title:'Colour palette',description:'Find the colours that love you back.',icon:SwatchBook},
] as const;
export const Route=createFileRoute('/tools')({head:()=>pageMeta('Style tools','Shopping gaps, inspiration boards, printable outfit cards and personal style ideas.'),component:Tools});
function Tools(){return <AppShell><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs uppercase text-muted-foreground">The styling desk</p><h1 className="mt-2 font-serif text-4xl">Your outfit tools</h1></div><Button asChild variant="outline"><Link to="/showcase" search={{page:0}}><Globe className="h-4 w-4"/>Shared wardrobes</Link></Button></div><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{tools.map((tool,index)=><Link to={tool.to} key={tool.to} className="group rounded-lg border border-border bg-card p-6 transition-colors hover:bg-accent/30"><div className="flex items-center justify-between"><tool.icon className="h-7 w-7 text-olive"/><span className="text-xs text-muted-foreground">0{index+1}</span></div><h2 className="mt-8 font-serif text-2xl">{tool.title}</h2><p className="mt-2 text-sm text-muted-foreground">{tool.description}</p><ArrowUpRight className="mt-5 h-5 w-5"/></Link>)}</div></AppShell>}