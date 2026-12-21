import { Link } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Sparkles, Layers, ShoppingBag, Palette, Pin, Printer, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play, SwatchBook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STYLES, useToolState } from '@/lib/wardrobe/tools';
import { HOME_TRENDS } from '@/lib/wardrobe/home-trends';
import { PaletteExample } from '@/components/wardrobe/PaletteResult';

const shortcuts = [
  { to: '/quiz', title: 'Style quiz', icon: Sparkles, tone: 'bg-secondary text-secondary-foreground' },
  { to: '/capsules', title: 'Capsules', icon: Layers, tone: 'bg-accent text-accent-foreground' },
  { to: '/shopping', title: 'Missing pieces', icon: ShoppingBag, tone: 'bg-home-blue text-home-blue-foreground' },
  { to: '/style', title: 'Find your style', icon: Palette, tone: 'bg-home-yellow text-home-yellow-foreground' },
  { to: '/pinterest', title: 'Inspiration boards', icon: Pin, tone: 'bg-secondary text-secondary-foreground' },
  { to: '/cards', title: 'Outfit cards', icon: Printer, tone: 'bg-accent text-accent-foreground' },
  { to: '/colour-palette', title: 'Colour palette', icon: SwatchBook, tone: 'bg-home-blue text-home-blue-foreground' },
] as const;

export function HomeIntroduction() {
  return <section className="mt-6 border-b border-border pb-6" aria-labelledby="home-intro-title">
    <h2 id="home-intro-title" className="font-serif text-xl">Welcome to Wardrobe Whisper</h2>
    <p className="mt-2 text-sm text-muted-foreground">Your personal wardrobe and outfit planner, with outfit inspo and suggested shopping lists for missing pieces.</p>
    <ol className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
      <li><span className="font-semibold">1. Sign in</span> to save your wardrobe and preferences for next time.</li>
      <li><span className="font-semibold">2. Add your clothes</span> in Wardrobe, upload photos and favourite pieces you love. No fancy photos needed. Just lay each piece flat on your bed and snap it, and we’ll clean up the image for you.</li>
      <li><span className="font-semibold">3. Plan a look</span> on Today: choose your occasion, weather and mood, then suggest an outfit.</li>
      <li><span className="font-semibold">4. Find your style</span> with the quiz or explore ten styles, with Australian brands listed first.</li>
      <li><span className="font-semibold">5. Keep and share</span> your favourites, plan your week, create capsules or download A5 outfit cards.</li>
      <li><span className="font-semibold">6. Find inspo and shopping ideas</span> in Inspiration boards and Missing pieces, with a suggested shopping list based on wardrobe gaps and your wishlist.</li>
    </ol>
    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">Use Missing pieces to explore wishlist shopping ideas; only pieces you deliberately publish appear on the public showcase.</p>
  </section>;
}

export function HomeColourPalette() {
  return <section className="mt-8 rounded-2xl border border-secondary bg-secondary/30 p-5 sm:p-7" aria-labelledby="home-colour-palette-title">
    <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <div>
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-secondary-foreground"><SwatchBook className="h-4 w-4" />Colour palette</div>
        <h2 id="home-colour-palette-title" className="mt-3 font-serif text-2xl sm:text-3xl">Find the colours that love you back</h2>
        <p className="mt-3 max-w-md text-sm text-muted-foreground">Answer seven short questions to discover your seasonal palette, your best neutrals and the colours to keep away from your face.</p>
        <Button asChild className="mt-5"><Link to="/colour-palette">Try the colour quiz<ArrowUpRight className="h-4 w-4" /></Link></Button>
        <p className="mt-3 text-xs text-muted-foreground">No photo upload and no face scan.</p>
      </div>
      <PaletteExample />
    </div>
  </section>;
}

export function HomeTools() {
  return <section className="mt-7" aria-labelledby="home-tools-title">
    <div className="mb-3 flex items-center justify-between gap-3"><h2 id="home-tools-title" className="font-serif text-xl">Your styling desk</h2><Button asChild variant="ghost" size="sm"><Link to="/tools">All tools <ArrowUpRight className="h-4 w-4" /></Link></Button></div>
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-7">{shortcuts.map(tool => <Button key={tool.to} asChild variant="ghost" className={`h-24 flex-col gap-2 whitespace-normal rounded-lg px-2 text-center hover:opacity-80 ${tool.tone}`}><Link to={tool.to}><tool.icon className="h-6 w-6" /><span className="text-xs font-medium sm:text-sm">{tool.title}</span></Link></Button>)}</div>
  </section>;
}

export function HomeInspiration() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [, setStyle] = useToolState('ww:style:v1', 'Casual');
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPlaying(!preference.matches);
    const update = () => setPlaying(!preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!playing || hovered || focused) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActiveIndex(index => (index + 1) % STYLES.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [playing, hovered, focused]);
  const select = (index: number) => {
    setActiveIndex((index + STYLES.length) % STYLES.length);
    setPlaying(false);
  };
  const style = STYLES[activeIndex];
  if (!style) return null;
  const trend = HOME_TRENDS[style.name];
  return <aside className="mt-6" aria-labelledby="home-inspo-title"
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <div className="mb-4 flex items-center justify-between"><h2 id="home-inspo-title" className="font-serif text-2xl">A little outfit inspo</h2><Palette className="h-5 w-5 text-olive" /></div>
    <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,280px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
      <img src={trend.image} alt={`${style.name} flat lay: ${trend.title}`} width={1024} height={1280} loading="lazy" className="aspect-[4/5] w-full rounded-lg bg-secondary object-cover" />
      <div className="min-w-0 space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="group" aria-label="Inspiration style">{STYLES.map((item, index) => <Button key={item.name} className="min-w-0 px-2 text-xs" variant={index === activeIndex ? 'secondary' : 'outline'} aria-pressed={index === activeIndex} onClick={() => select(index)}>{item.name}</Button>)}</div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-muted-foreground">{activeIndex + 1} / {STYLES.length}</span>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Previous inspiration" title="Previous inspiration" onClick={() => select(activeIndex - 1)}><ChevronLeft /></Button>
            <Button variant="ghost" size="icon" aria-label={playing ? 'Pause inspiration' : 'Play inspiration'} title={playing ? 'Pause inspiration' : 'Play inspiration'} onClick={() => setPlaying(value => !value)}>{playing ? <Pause /> : <Play />}</Button>
            <Button variant="ghost" size="icon" aria-label="Next inspiration" title="Next inspiration" onClick={() => select(activeIndex + 1)}><ChevronRight /></Button>
          </div>
        </div>
        <article aria-live={playing ? 'off' : 'polite'}>
          <div className="border-l-4 border-rose pl-4"><p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">2026 trend edit · {style.name}</p><h3 className="mt-1 font-serif text-2xl">{trend.title}</h3><p className="mt-2 text-sm text-muted-foreground">{trend.detail}</p><p className="mt-3 text-sm">{trend.pieces.join(' · ')}</p></div>
        </article>
        <p className="text-xs text-muted-foreground">Summer 2026 · Clothing-first outfit ideas</p>
        <Button asChild variant="outline" className="w-full sm:w-auto"><Link to="/style" onClick={() => setStyle(style.name)}>Explore {style.name} <ArrowUpRight className="h-4 w-4" /></Link></Button>
      </div>
    </div>
  </aside>;
}