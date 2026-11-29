import { Link } from '@tanstack/react-router';
import { Sparkles, Layers, ShoppingBag, Palette, Pin, Printer, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import oliveImage from '@/assets/inspiration/olive-everyday.jpg';
import roseImage from '@/assets/inspiration/rose-polished.jpg';
import blueImage from '@/assets/inspiration/blue-creative.jpg';

const shortcuts = [
  { to: '/quiz', title: 'Style quiz', icon: Sparkles, tone: 'bg-secondary text-secondary-foreground' },
  { to: '/capsules', title: 'Capsules', icon: Layers, tone: 'bg-accent text-accent-foreground' },
  { to: '/shopping', title: 'Missing pieces', icon: ShoppingBag, tone: 'bg-home-blue text-home-blue-foreground' },
  { to: '/style', title: 'Find your style', icon: Palette, tone: 'bg-home-yellow text-home-yellow-foreground' },
  { to: '/pinterest', title: 'Inspiration boards', icon: Pin, tone: 'bg-secondary text-secondary-foreground' },
  { to: '/cards', title: 'Outfit cards', icon: Printer, tone: 'bg-accent text-accent-foreground' },
] as const;

export function HomeTools() {
  return <section className="mt-7" aria-labelledby="home-tools-title">
    <div className="mb-3 flex items-center justify-between gap-3"><h2 id="home-tools-title" className="font-serif text-xl">Your styling desk</h2><Button asChild variant="ghost" size="sm"><Link to="/tools">All tools <ArrowUpRight className="h-4 w-4" /></Link></Button></div>
    <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">{shortcuts.map(tool => <Button key={tool.to} asChild variant="ghost" className={`h-24 flex-col gap-2 whitespace-normal rounded-lg px-2 text-center hover:opacity-80 ${tool.tone}`}><Link to={tool.to}><tool.icon className="h-6 w-6" /><span className="text-xs font-medium sm:text-sm">{tool.title}</span></Link></Button>)}</div>
  </section>;
}

const inspiration = [
  { image: oliveImage, title: 'Everyday olive', style: 'Relaxed layers & denim', alt: 'Olive vest, white shirt and wide-leg jeans with a rose scarf' },
  { image: roseImage, title: 'A little polished', style: 'Rose satin & burgundy', alt: 'Dusty rose satin jacket with burgundy trousers and nude shoes' },
  { image: blueImage, title: 'Creative spirit', style: 'Florals & soft blues', alt: 'Navy floral tunic with charcoal trousers and blue boots' },
];

export function HomeInspiration() {
  return <aside className="mt-8 lg:mt-0" aria-labelledby="home-inspo-title">
    <div className="mb-4 flex items-center justify-between"><h2 id="home-inspo-title" className="font-serif text-2xl">A little outfit inspo</h2><Palette className="h-5 w-5 text-olive" /></div>
    <div className="grid grid-cols-3 gap-3 lg:grid-cols-2">{inspiration.map((look, index) => <article key={look.title} className={index === 0 ? 'lg:col-span-2' : ''}>
      <img src={look.image} alt={look.alt} className="aspect-[2/3] w-full rounded-lg object-cover" loading={index === 0 ? 'eager' : 'lazy'} />
      <h3 className="mt-2 font-serif text-base sm:text-lg">{look.title}</h3><p className="mt-1 text-xs text-muted-foreground">{look.style}</p>
    </article>)}</div>
    <p className="mt-3 text-xs text-muted-foreground">Illustrative style inspiration</p>
    <Button asChild variant="outline" className="mt-4 w-full"><Link to="/style">Explore your style <ArrowUpRight className="h-4 w-4" /></Link></Button>
  </aside>;
}