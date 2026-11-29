import type { STYLES } from './tools';

type StyleName = typeof STYLES[number]['name'];
type BrandExample = { name: string; pieces: string; source: string };
const basics = 'https://www.ldnfashion.com/features/fashion-brands-millennials-love/';
const boho = 'https://www.vogue.co.uk/article/best-boho-fashion-brands-2026';
const australian = 'https://coveti.com/australian-fashion-brands/';
const french = 'https://www.whowhatwear.com/fashion/shopping/cos-sezane-reformation-blouses';
const workwear = 'https://www.glossyria.com/dress-for-success-elevate-your-work-wardrobe-with-reiss-hobbs-and-karen-millen/';
const essentials = 'https://www.vogue.com/article/wardrobing-brands';

// Curated style examples, not exclusive classifications or live product availability.
export const STYLE_BRANDS: Record<StyleName, BrandExample[]> = {
  Casual: [
    { name: 'UNIQLO', pieces: 'Cotton tees, practical knitwear and easy everyday layers.', source: basics },
    { name: 'Levi’s', pieces: 'Straight-leg jeans and denim staples for relaxed dressing.', source: basics },
    { name: 'ARKET', pieces: 'Simple T-shirts, relaxed shirts and everyday knitwear.', source: basics },
  ],
  Boho: [
    { name: 'Free People', pieces: 'Suede layers, floaty shapes and free-spirited separates.', source: boho },
    { name: 'Chloé', pieces: 'Ruffled blouses, flowing dresses, fringe and soft movement.', source: boho },
    { name: 'Spell', pieces: 'Vintage-inspired prints and flowing bohemian dresses.', source: 'https://www.apartstyle.com/post/brands-like-zimmermann' },
  ],
  Smart: [
    { name: 'Reiss', pieces: 'Polished blazers, blouses and work-to-weekend trousers.', source: workwear },
    { name: 'Hobbs', pieces: 'Office-ready dresses, refined blouses and smart trousers.', source: workwear },
    { name: 'Scanlan Theodore', pieces: 'Refined workwear, knit dressing and tailored separates.', source: australian },
  ],
  Minimalist: [
    { name: 'COS', pieces: 'Clean shapes, wide-leg trousers and sculptural, pared-back tops.', source: basics },
    { name: 'Toteme', pieces: 'Understated layers and cohesive wardrobe essentials.', source: essentials },
    { name: 'The Row', pieces: 'Restrained silhouettes and refined, logo-light essentials.', source: essentials },
  ],
  Romantic: [
    { name: 'Zimmermann', pieces: 'Lace, ruffles and floral dresses with soft movement.', source: australian },
    { name: 'Reformation', pieces: 'Vintage-inspired blouses, soft silhouettes and floral dresses.', source: french },
    { name: 'Dôen', pieces: 'Whimsical skirts and gentle, feminine bohemian shapes.', source: boho },
  ],
  'Casual-chic': [
    { name: 'Sézane', pieces: 'Pretty French blouses styled with jeans and ballet flats.', source: french },
    { name: 'ARKET', pieces: 'Relaxed tailoring, Oxford shirts and elevated everyday staples.', source: basics },
    { name: 'Reiss', pieces: 'Soft tailoring and polished knits that dress up everyday outfits.', source: 'https://www.chicstylecollective.com/reiss-vs-ralph-lauren/' },
  ],
  Glamoratti: [
    { name: 'Alex Perry', pieces: 'Sculpted evening dresses, corsetry and red-carpet drama.', source: australian },
    { name: 'Rachel Gilbert', pieces: 'Embellished eveningwear and statement occasion dressing.', source: australian },
    { name: 'Rebecca Vallance', pieces: 'Polished occasion dresses and dressed-up tailoring.', source: australian },
  ],
  Tailored: [
    { name: 'Theory', pieces: 'Precisely cut blazers, fitted shirts and sharp trousers.', source: 'https://www.theory.com/women/theory-wardrobe/?editorial-tile=true' },
    { name: 'Camilla and Marc', pieces: 'Clean tailoring and structured modern separates.', source: australian },
    { name: 'Scanlan Theodore', pieces: 'Refined jackets and workwear with considered proportions.', source: australian },
  ],
  'Colour-block': [
    { name: 'Gorman', pieces: 'Playful colour and graphic prints; choose bold separates to mix.', source: 'https://www.apartstyle.com/post/brands-like-gorman' },
    { name: 'Stine Goya', pieces: 'Expressive colour palettes and artistic prints on modern shapes.', source: 'https://www.apartstyle.com/post/brands-like-gorman' },
    { name: 'Alémais', pieces: 'Colourful printed separates and dresses for expressive pairings.', source: australian },
  ],
  Classic: [
    { name: 'Ralph Lauren', pieces: 'Heritage-inspired shirting, knitwear and preppy staples.', source: 'https://www.chicstylecollective.com/reiss-vs-ralph-lauren/' },
    { name: 'Hobbs', pieces: 'Timeless dresses and polished, enduring workwear.', source: workwear },
    { name: 'J.Crew', pieces: 'Wardrobe staples, classic knits and corduroy trousers.', source: essentials },
  ],
};

const localGuide = 'https://www.broadsheet.com.au/national/fashion/article/australian-clothing-brands';
const weekly = 'https://www.womensweekly.com.au/fashion/best-australian-fashion-brands/';
const iconic = 'https://www.theiconic.com.au/';
export const AUSTRALIAN_STYLE_BRANDS: Record<StyleName, BrandExample[]> = {
  Casual: [
    { name: 'Assembly Label', pieces: 'Relaxed everyday silhouettes and simple wardrobe staples.', source: localGuide },
    { name: 'JAG', pieces: 'Denim and versatile basics for easy weekend outfits.', source: weekly },
    { name: 'THE ICONIC · Australian retailer', pieces: 'Look for casual denim, tees and sneakers across its brands.', source: iconic },
  ],
  Boho: [
    { name: 'Spell', pieces: 'Byron Bay bohemian prints, earthy colours and flowing shapes.', source: 'https://www.australia.com/en/things-to-do/sustainable-travel/australian-sustainable-fashion-brands.html' },
    { name: 'Tree of Life · Australian brand & retailer', pieces: 'Bohemian skirts, scarves, flowing dresses and relaxed separates.', source: 'https://treeoflife.com.au/' },
    { name: 'Boteh', pieces: 'Vibrant resort prints and breezy cotton-linen shapes.', source: 'https://www.broadsheet.com.au/national/fashion/article/bohemian-fashion-australia' },
  ],
  Smart: [
    { name: 'Witchery', pieces: 'Everyday workwear and polished modern separates.', source: weekly },
    { name: 'SABA', pieces: 'Smart blazers, tailored trousers and refined shirts.', source: 'https://www.theiconic.com.au/saba/' },
    { name: 'THE ICONIC · Australian retailer', pieces: 'Explore its SABA workwear edit for smart separates.', source: 'https://www.theiconic.com.au/saba/' },
  ],
  Minimalist: [
    { name: 'St. Agni', pieces: 'Understated workwear and pared-back, refined dressing.', source: localGuide },
    { name: 'Bassike', pieces: 'Relaxed casual silhouettes for a simple, considered wardrobe.', source: localGuide },
    { name: 'THE ICONIC · Australian retailer', pieces: 'Its AERE label offers pared-back, polished capsule pieces.', source: localGuide },
  ],
  Romantic: [
    { name: 'Zimmermann', pieces: 'Romantic florals, lace and ruffled dresses.', source: australian },
    { name: 'Aje', pieces: 'Statement dresses with feminine shapes and sculptural detail.', source: weekly },
    { name: 'Trenery · Australian brand & retailer', pieces: 'Look for floral satin skirts and silk shirts in its occasion edit.', source: 'https://www.trenery.com.au/women-style-edits-events/?src=fh' },
  ],
  'Casual-chic': [
    { name: 'Country Road', pieces: 'Linen dresses, denim dresses and relaxed polished shapes.', source: 'https://www.theiconic.com.au/country-road-clothing-dresses/' },
    { name: 'Trenery', pieces: 'Linen trousers, silk shirts and denim for elevated everyday outfits.', source: 'https://www.theiconic.com.au/trenery/' },
    { name: 'THE ICONIC · Australian retailer', pieces: 'Browse its Trenery edit for relaxed, refined separates.', source: 'https://www.theiconic.com.au/trenery/' },
  ],
  Glamoratti: [
    ...STYLE_BRANDS.Glamoratti,
    { name: 'Trenery · Australian brand & retailer', pieces: 'For softer evening glamour, look for satin, velvet and pearl accessories in its occasion edit.', source: 'https://www.trenery.com.au/women-style-edits-events/?src=fh' },
  ],
  Tailored: [
    { name: 'Camilla and Marc', pieces: 'Clean tailoring and structured modern separates.', source: australian },
    { name: 'Scanlan Theodore', pieces: 'Refined workwear, jackets and precise proportions.', source: australian },
    { name: 'SABA · Australian brand & retailer', pieces: 'Tailored wide-leg trousers, wool blazers and sculpted jackets.', source: 'https://www.theiconic.com.au/saba/' },
  ],
  'Colour-block': [
    { name: 'Gorman', pieces: 'Playful colour and graphic prints; mix bold separates for colour-block outfits.', source: 'https://www.apartstyle.com/post/brands-like-gorman' },
    { name: 'Alémais', pieces: 'Colourful printed dresses and separates for expressive pairings.', source: australian },
    { name: 'THE ICONIC · Australian retailer', pieces: 'Look for solid bright tops and trousers to build your own colour pairings.', source: iconic },
  ],
  Classic: [
    { name: 'Sportscraft', pieces: 'Classic tees, linen blazers and straight trousers.', source: 'https://www.theiconic.com.au/sportscraft/' },
    { name: 'Trenery', pieces: 'Trench coats, silk shirts and refined jackets for timeless outfits.', source: 'https://www.trenery.com.au/women-style-edits-events/?src=fh' },
    { name: 'THE ICONIC · Australian retailer', pieces: 'Browse its Sportscraft edit for enduring wardrobe staples.', source: 'https://www.theiconic.com.au/sportscraft/' },
  ],
};
const localNames = new Set(['Spell', 'Scanlan Theodore', 'Zimmermann', 'Alex Perry', 'Rachel Gilbert', 'Rebecca Vallance', 'Camilla and Marc', 'Gorman', 'Alémais']);
export function styleBrandGroups(style: StyleName) {
  return [
    { title: 'Australian brands & retailers first', brands: AUSTRALIAN_STYLE_BRANDS[style] },
    { title: 'International inspiration', brands: STYLE_BRANDS[style].filter(brand => !localNames.has(brand.name)) },
  ].filter(group => group.brands.length > 0);
}
