import casualImage from '@/assets/home-trends/casual.jpg';
import bohoImage from '@/assets/home-trends/boho.jpg';
import smartImage from '@/assets/home-trends/smart.jpg';
import minimalistImage from '@/assets/home-trends/minimalist.jpg';
import romanticImage from '@/assets/home-trends/romantic.jpg';
import casualChicImage from '@/assets/home-trends/casual-chic.jpg';
import glamorattiImage from '@/assets/home-trends/glamoratti.jpg';
import tailoredImage from '@/assets/home-trends/tailored.jpg';
import colourBlockImage from '@/assets/home-trends/colour-block.jpg';
import classicImage from '@/assets/home-trends/classic.jpg';
import type { STYLES } from './tools';

type StyleName = typeof STYLES[number]['name'];
type HomeTrend = {
  image: string;
  title: string;
  detail: string;
  pieces: string[];
};

export const HOME_TRENDS: Record<StyleName, HomeTrend> = {
  Casual: {
    image: casualImage,
    title: 'Butter yellow + barrel denim',
    detail: 'A soft colour lift, relaxed shirting and easy curved denim.',
    pieces: ['Butter-yellow shirt', 'Barrel-leg jeans', 'Leather sandals'],
  },
  Boho: {
    image: bohoImage,
    title: 'Refined boho',
    detail: 'Broderie, tonal texture and artisanal details without the costume feel.',
    pieces: ['Broderie blouse', 'Embroidered maxi skirt', 'Suede sandals'],
  },
  Smart: {
    image: smartImage,
    title: 'The modern waistcoat',
    detail: 'Relaxed tailoring, fluid trousers and a silk accent at the neck.',
    pieces: ['Cocoa waistcoat', 'Ivory wide-leg trousers', 'Silk scarf'],
  },
  Minimalist: {
    image: minimalistImage,
    title: 'Sculptural minimalism',
    detail: 'An asymmetric drape, a clean column skirt and bold silver accents.',
    pieces: ['Draped ivory top', 'Charcoal column skirt', 'Sculptural silver'],
  },
  Romantic: {
    image: romanticImage,
    title: 'Broderie romance',
    detail: 'Dusty rose, delicate ruffles and airy texture in one easy dress.',
    pieces: ['Broderie midi dress', 'Chiffon scarf', 'Cream slingbacks'],
  },
  'Casual-chic': {
    image: casualChicImage,
    title: 'Long shorts + ballet flats',
    detail: 'Striped poplin, dark denim and burgundy flats with off-duty polish.',
    pieces: ['Striped poplin', 'Long denim shorts', 'Burgundy ballet flats'],
  },
  Glamoratti: {
    image: glamorattiImage,
    title: 'Draped plum satin',
    detail: 'Rich colour, sculpted folds and high-shine gold for after dark.',
    pieces: ['Plum satin dress', 'Gold heels', 'Sculptural earrings'],
  },
  Tailored: {
    image: tailoredImage,
    title: 'Fluid suiting',
    detail: 'A sleeveless waistcoat and wide-leg trousers soften sharp tailoring.',
    pieces: ['Sleeveless waistcoat', 'Wide-leg trousers', 'Leather loafers'],
  },
  'Colour-block': {
    image: colourBlockImage,
    title: 'Yellow, violet + orange',
    detail: 'Confident blocks of this year’s brightest colour, balanced by cream.',
    pieces: ['Yellow knit', 'Violet satin skirt', 'Orange bag'],
  },
  Classic: {
    image: classicImage,
    title: 'Relaxed timeless tailoring',
    detail: 'Silk, camel pleats and a navy blazer refreshed with easier proportions.',
    pieces: ['Silk shirt', 'Camel pleats', 'Navy blazer'],
  },
};
