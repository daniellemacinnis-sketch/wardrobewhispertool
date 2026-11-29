import { STYLE_INFLUENCERS } from '@/lib/wardrobe/style-influencers';
import type { STYLES } from '@/lib/wardrobe/tools';
import { InspirationDetails } from './InspirationDetails';

export function StyleInfluencers({ style }: { style: typeof STYLES[number]['name'] }) {
  const inspiration = STYLE_INFLUENCERS[style];
  return <section className="mt-8 border-y border-border py-6" aria-label={`${style} influencer inspiration`}>
    <h3 className="font-serif text-2xl">People to follow for {style.toLowerCase()} inspo</h3>
    <div className="mt-4 divide-y divide-border">{inspiration.creators.map(creator => <div key={creator.handle} className="py-3">
      <h4 className="text-sm font-semibold">{creator.name}</h4>
      <p className="mt-1 break-words text-xs text-muted-foreground">@{creator.handle}</p>
      <p className="mt-2 text-sm leading-relaxed">{creator.why}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <InspirationDetails title={creator.name} url={`https://www.instagram.com/${creator.handle}/`} notes={creator.why} label="Profile details" />
        <InspirationDetails title={`${creator.name} · style reference`} url={creator.source} notes={creator.why} label="Style reference" variant="ghost" />
      </div>
    </div>)}</div>
    <h4 className="mt-6 font-serif text-lg">From {inspiration.featured.name}’s outfit archive</h4>
    <div className="mt-3 grid grid-cols-2 gap-3">{inspiration.images.map(image => <figure key={image.url} className="min-w-0">
      <img src={image.url} alt={`${inspiration.featured.name}: ${image.caption}`} loading="lazy" className="aspect-[2/3] w-full rounded-lg bg-muted object-contain" />
      <figcaption className="mt-2 text-xs leading-relaxed">{image.caption}</figcaption>
    </figure>)}</div>
    <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Published archive photos · {inspiration.featured.name === 'Elle Ferguson' ? 'Supplied / Nine' : 'Kate Waterhouse'}. Selected style examples, not a live Instagram feed or current product availability.</p>
    <InspirationDetails title={`${inspiration.featured.name} · photo source`} url={inspiration.featured.source} label="Photo source" variant="ghost" />
  </section>;
}