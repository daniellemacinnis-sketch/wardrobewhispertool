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