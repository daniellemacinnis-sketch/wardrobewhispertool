import image0_0 from '@/assets/influencers/casual-0.jpg.asset.json';
import image0_1 from '@/assets/influencers/casual-1.jpg.asset.json';
import image1_0 from '@/assets/influencers/boho-0.jpg.asset.json';
import image1_1 from '@/assets/influencers/boho-1.jpg.asset.json';
import image2_0 from '@/assets/influencers/smart-0.jpg.asset.json';
import image2_1 from '@/assets/influencers/smart-1.jpg.asset.json';
import image3_0 from '@/assets/influencers/minimalist-0.jpg.asset.json';
import image3_1 from '@/assets/influencers/minimalist-1.jpg.asset.json';
import image4_0 from '@/assets/influencers/romantic-0.jpg.asset.json';
import image4_1 from '@/assets/influencers/romantic-1.jpg.asset.json';
import image5_0 from '@/assets/influencers/casual-chic-0.jpg.asset.json';
import image5_1 from '@/assets/influencers/casual-chic-1.jpg.asset.json';
import image6_0 from '@/assets/influencers/glamoratti-0.jpg.asset.json';
import image6_1 from '@/assets/influencers/glamoratti-1.jpg.asset.json';
import image7_0 from '@/assets/influencers/tailored-0.jpg.asset.json';
import image7_1 from '@/assets/influencers/tailored-1.jpg.asset.json';
import image8_0 from '@/assets/influencers/colour-block-0.jpg.asset.json';
import image8_1 from '@/assets/influencers/colour-block-1.jpg.asset.json';
import image9_0 from '@/assets/influencers/classic-0.jpg.asset.json';
import image9_1 from '@/assets/influencers/classic-1.jpg.asset.json';
import type { STYLES } from './tools';
type StyleName = typeof STYLES[number]['name'];
const kateSource = 'https://katewaterhouse.com/2023-my-year-in-outfits/';
const elleSource = 'https://www.nine.com.au/lifestyle/fashion-beauty/elle-ferguson-autumn-dressing-they-all-hate-us-20180309-p5om97.html';
const guide = 'https://www.newidea.com.au/lifestyle/australian-fashion-bloggers-the-ultimate-list/';
const saraSource = 'https://www.theundone.com/blogs/beundone/in-her-wardrobe-sara-crampton';
const kate = { name: 'Kate Waterhouse', handle: 'katewaterhouse', why: 'Australian outfit diaries spanning relaxed separates, tailoring and occasion dressing.', source: kateSource };
const sara = { name: 'Sara Crampton', handle: 'harperandharley', why: 'Neutral, relaxed and refined outfits with practical wardrobe staples.', source: saraSource };
const carmen = { name: 'Carmen Hamilton', handle: 'carmengracehamilton', why: 'Australian styling inspiration for trouser suits, modern proportions and confident colour.', source: guide };
const nicole = { name: 'Nicole Warne', handle: 'nicolewarne', why: 'Classic, minimal dressing with a modern twist, plus polished occasion looks.', source: 'https://www.smh.com.au/lifestyle/fashion/inside-the-wardrobe-of-model-nicole-warne-20211117-p599ph.html' };
type Creator = typeof kate;
type StyleInspiration = { creators: Creator[]; featured: Creator; images: { url: string; caption: string }[] };
export const STYLE_INFLUENCERS: Record<StyleName, StyleInspiration> = {
  'Casual': { creators: [kate, sara], featured: kate, images: [{ url: image0_0.url, caption: 'Shirt and relaxed jeans' }, { url: image0_1.url, caption: 'Knitwear and denim' }] },
  'Boho': { creators: [{ name: 'Elle Ferguson', handle: 'elle_ferguson', why: 'Boho-meets-beach dressing, natural textures and relaxed shapes.', source: elleSource }, kate], featured: { name: 'Elle Ferguson', handle: 'elle_ferguson', why: 'Boho-meets-beach dressing.', source: elleSource }, images: [{ url: image1_0.url, caption: 'Soft blouse and shorts' }, { url: image1_1.url, caption: 'Denim and a patterned scarf' }] },
  'Smart': { creators: [kate, carmen], featured: kate, images: [{ url: image2_0.url, caption: 'Structured blazer over a dark base' }, { url: image2_1.url, caption: 'Coordinated tailored separates' }] },
  'Minimalist': { creators: [sara, nicole, kate], featured: kate, images: [{ url: image3_0.url, caption: 'Simple dark dress' }, { url: image3_1.url, caption: 'Black top and neutral trousers' }] },
  'Romantic': { creators: [kate, nicole], featured: kate, images: [{ url: image4_0.url, caption: 'Soft floral dress' }, { url: image4_1.url, caption: 'Sculptural feminine dress' }] },
  'Casual-chic': { creators: [kate, sara], featured: kate, images: [{ url: image5_0.url, caption: 'Blazer, tee and denim' }, { url: image5_1.url, caption: 'Light layers and relaxed tailoring' }] },
  'Glamoratti': { creators: [kate, nicole], featured: kate, images: [{ url: image6_0.url, caption: 'Embellished evening dress' }, { url: image6_1.url, caption: 'Statement pink occasion dress' }] },
  'Tailored': { creators: [kate, carmen], featured: kate, images: [{ url: image7_0.url, caption: 'Coordinated suit' }, { url: image7_1.url, caption: 'Blazer and sharp dark separates' }] },
  'Colour-block': { creators: [carmen, { name: 'Blair Eadie', handle: 'blaireadiebee', why: 'Polished colour blocking, vibrant tones and statement accessories.', source: 'https://katewaterhouse.com/wardrobe-envy-blair-eadie/' }, kate], featured: kate, images: [{ url: image8_0.url, caption: 'Warm-toned coordinated separates' }, { url: image8_1.url, caption: 'Playful colour and print pairing' }] },
  'Classic': { creators: [kate, nicole, sara], featured: kate, images: [{ url: image9_0.url, caption: 'Simple dark dress' }, { url: image9_1.url, caption: 'Light tailored jacket and shorts' }] },
};
