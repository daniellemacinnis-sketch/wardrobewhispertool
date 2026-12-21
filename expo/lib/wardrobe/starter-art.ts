/**
 * One flat outline drawing per starter cut, all on a 100 x 125 canvas with the same line weight.
 * `body` paths take the fill colour the app passes in; `lines` and `dots` are details drawn on top.
 */
export type StarterDrawing = { body: string[]; lines?: string[]; dots?: [number, number][] };

export const ART_VIEWBOX = '0 0 100 125';
export const ART_LINE_WIDTH = 1.3;

const JEAN_LINES = ['M31 27 L69 27', 'M50 27 L50 44', 'M32 36 Q39 35 41 27', 'M68 36 Q61 35 59 27'];
const SHOE_SOLE = 'M11 92 L90 92';

export const STARTER_ART: Record<string, StarterDrawing> = {
  'crew-tee': {
    body: ['M36 24 Q50 34 64 24 L84 36 L77 53 L68 48 L68 100 L32 100 L32 48 L23 53 L16 36 Z'],
    lines: ['M39.5 26 Q50 38 60.5 26'],
  },
  'v-tee': {
    body: ['M37 24 L50 42 L63 24 L84 36 L77 53 L68 48 L68 100 L32 100 L32 48 L23 53 L16 36 Z'],
    lines: ['M40.5 26 L50 38.5 L59.5 26'],
  },
  'button-shirt': {
    body: ['M38 22 L50 29 L62 22 L82 32 L91 92 L80 94 L72 52 L71 102 L29 102 L28 52 L20 94 L9 92 L18 32 Z'],
    lines: ['M38 22 L43 35 L50 29 L57 35 L62 22', 'M50 29 L50 102', 'M10 86 L21 88', 'M79 88 L90 86'],
    dots: [[52.5, 42], [52.5, 54], [52.5, 66], [52.5, 78], [52.5, 90]],
  },
  'shell-top': {
    body: ['M38 24 Q50 36 62 24 L70 27 Q68 42 75 50 L72 100 L28 100 L25 50 Q32 42 30 27 Z'],
    lines: ['M28.5 95 L71.5 95'],
  },
  'crew-jumper': {
    body: ['M37 24 Q50 33 63 24 L82 34 L92 90 L80 93 L72 54 L72 100 L28 100 L28 54 L20 93 L8 90 L18 34 Z'],
    lines: ['M40 26.5 Q50 37 60 26.5', 'M28 94 L72 94', 'M9 84.5 L21 87.5', 'M79 87.5 L91 84.5'],
  },
  cardigan: {
    body: ['M40 23 L50 48 L60 23 L82 34 L92 90 L80 93 L72 54 L72 102 L28 102 L28 54 L20 93 L8 90 L18 34 Z'],
    lines: ['M50 48 L50 102', 'M28 96 L72 96', 'M9 84.5 L21 87.5', 'M79 87.5 L91 84.5'],
    dots: [[53, 58], [53, 70], [53, 82]],
  },
  'straight-jeans': {
    body: ['M31 20 L69 20 L71 118 L54 118 L50 46 L46 118 L29 118 Z'],
    lines: JEAN_LINES,
  },
  'bootcut-jeans': {
    body: ['M32 20 L68 20 L66 80 L77 118 L56 118 L50 46 L44 118 L23 118 L34 80 Z'],
    lines: ['M32 27 L68 27', 'M50 27 L50 44', 'M33 36 Q39 35 41 27', 'M67 36 Q61 35 59 27'],
  },
  'wide-trousers': {
    body: ['M33 20 L67 20 L84 118 L55 118 L50 44 L45 118 L16 118 Z'],
    lines: ['M32 27 L68 27', 'M41 27 L37 60', 'M59 27 L63 60'],
  },
  'tailored-trousers': {
    body: ['M31 20 L69 20 L66 118 L55 118 L50 46 L45 118 L34 118 Z'],
    lines: ['M31 27 L69 27', 'M40.5 27 L39.5 116', 'M59.5 27 L60.5 116', 'M33 28 L37 40', 'M67 28 L63 40'],
  },
  'a-line-skirt': {
    body: ['M36 24 L64 24 L86 102 Q50 110 14 102 Z'],
    lines: ['M34.3 30 L65.7 30'],
  },
  'pencil-skirt': {
    body: ['M34 22 L66 22 Q73 52 66 106 L34 106 Q27 52 34 22 Z'],
    lines: ['M32.8 28.5 L67.2 28.5', 'M50 92 L50 106'],
  },
  'shift-dress': {
    body: ['M40 12 Q50 24 60 12 L68 15 Q66 30 73 38 L77 114 L23 114 L27 38 Q34 30 32 15 Z'],
    lines: ['M35 46 L39 56', 'M65 46 L61 56'],
  },
  'wrap-dress': {
    body: ['M40 12 L50 32 L60 12 L80 22 L76 39 L66 35 L64 56 L82 116 L18 116 L36 56 L34 35 L24 39 L20 22 Z'],
    lines: ['M57 18 L37 56', 'M36 56 L64 56', 'M38 56 L31 72', 'M38 56 L41 73', 'M41 56 Q58 86 63 116'],
  },
  'shirt-dress': {
    body: ['M39 12 L50 19 L61 12 L80 22 L76 40 L67 36 L66 56 L75 116 L25 116 L34 56 L33 36 L24 40 L20 22 Z'],
    lines: ['M39 12 L44 25 L50 19 L56 25 L61 12', 'M50 19 L50 116', 'M34 55 L66 55', 'M33.4 60 L66.6 60'],
    dots: [[52.5, 30], [52.5, 42], [52.5, 72], [52.5, 86], [52.5, 100]],
  },
  'slip-dress': {
    body: ['M38 10 L40.5 10 L41 26 Q50 35 59 26 L59.5 10 L62 10 L62.5 26 L69 34 L66 56 L79 116 L21 116 L34 56 L31 34 L37.5 26 Z'],
    lines: ['M31 34 Q50 26 69 34'],
  },
  'fit-flare-dress': {
    body: ['M40 12 Q50 25 60 12 L68 15 Q66 28 71 36 L63 56 L90 108 Q50 118 10 108 L37 56 L29 36 Q34 28 32 15 Z'],
    lines: ['M37 56 L63 56'],
  },
  'maxi-dress': {
    body: ['M39 6 Q50 19 61 6 L68 9 Q67 20 72 28 L66 42 L82 121 L18 121 L34 42 L28 28 Q33 20 32 9 Z'],
    lines: ['M34 42 L66 42', 'M25.5 88 L74.5 88'],
  },
  blazer: {
    body: ['M38 20 L50 54 L62 20 L82 30 L91 96 L79 98 L72 52 L73 106 L27 106 L28 52 L21 98 L9 96 L18 30 Z'],
    lines: ['M38 20 L33 37 L41 41 L50 54', 'M62 20 L67 37 L59 41 L50 54', 'M50 54 L50 106', 'M32 82 L43 82', 'M57 82 L68 82'],
    dots: [[53, 62], [53, 74]],
  },
  'trench-coat': {
    body: ['M38 12 L50 40 L62 12 L80 22 L89 86 L77 88 L71 44 L77 121 L23 121 L29 44 L23 88 L11 86 L20 22 Z'],
    lines: ['M38 12 L32 29 L40 33 L50 40', 'M62 12 L68 29 L60 33 L50 40', 'M50 40 L47 121', 'M27.8 62 L72.2 62', 'M27.3 69 L72.7 69', 'M45 60.5 L54 60.5 L54 70.5 L45 70.5 Z'],
    dots: [[42, 50], [57, 50], [42, 82], [57, 82]],
  },
  'denim-jacket': {
    body: ['M38 22 L50 30 L62 22 L82 32 L91 88 L79 90 L72 52 L72 92 L28 92 L28 52 L21 90 L9 88 L18 32 Z'],
    lines: ['M38 22 L43 35 L50 30 L57 35 L62 22', 'M50 30 L50 92', 'M28 86 L72 86', 'M33 50 L43 50 L43 60 L38 63 L33 60 Z', 'M57 50 L67 50 L67 60 L62 63 L57 60 Z', 'M10 82.5 L21.5 84.5', 'M78.5 84.5 L90 82.5'],
    dots: [[52.5, 40], [52.5, 54], [52.5, 68], [52.5, 80]],
  },
  'wool-coat': {
    body: ['M38 12 L50 46 L62 12 L82 23 L91 92 L79 94 L72 48 L75 121 L25 121 L28 48 L21 94 L9 92 L18 23 Z'],
    lines: ['M38 12 L29 31 L39 37 L50 46', 'M62 12 L71 31 L61 37 L50 46', 'M50 46 L50 121', 'M31 80 L43 80 L43 85 L31 85 Z', 'M57 80 L69 80 L69 85 L57 85 Z'],
    dots: [[53.5, 56], [53.5, 70], [53.5, 84]],
  },
  sneakers: {
    body: ['M12 88 Q10 76 22 74 Q36 72 46 60 Q50 54 58 55 L74 50 Q80 49 82 55 L88 78 Q90 84 90 88 Z', 'M10 88 L90 88 L90 94 Q90 98 86 98 L14 98 Q10 98 10 94 Z'],
    lines: ['M39 67 L47 72', 'M43 63 L51 68', 'M47 59 L55 64', 'M25 74 Q29 81 27 88', 'M62 54 Q66 66 62 76'],
  },
  'ballet-flats': {
    body: ['M10 91 Q10 83 22 80 L34 77 Q46 89 62 87 Q76 84 83 72 Q90 71 90 80 L90 93 Q90 97 86 97 L14 97 Q10 97 10 91 Z'],
    lines: [SHOE_SOLE, 'M30 76 L37 81 L37 75.5 L30 80.5 Z'],
  },
  'ankle-boots': {
    body: ['M10 92 Q10 82 24 80 Q42 78 50 66 L54 42 L84 40 L86 84 L86 102 L72 102 L72 94 L58 94 Q40 96 16 96 Q10 96 10 92 Z'],
    lines: ['M11 91 Q40 92 72 90', 'M64 41.5 L62 60 Q70 67 78 60 L76 40.5'],
  },
  'block-pumps': {
    body: ['M10 90 Q10 84 20 82 Q34 80 44 85 Q60 89 73 70 Q77 63 84 63 Q90 63 90 72 L90 102 L78 102 L78 86 Q70 93 56 94 L16 94 Q10 94 10 90 Z'],
    lines: ['M11 90.5 Q40 91 58 90', 'M78 74 L78 86'],
  },
  loafers: {
    body: ['M10 90 Q10 82 22 79 Q34 76 42 69 L60 67 Q66 76 78 73 Q86 70 89 76 L90 90 L90 98 L76 98 L76 95 L16 95 Q10 95 10 90 Z'],
    lines: ['M11 91 L90 91', 'M44 70 L50 82 L63 79 L60 67', 'M22 79 Q32 84 50 82'],
  },
};

function luminance(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match?.[1]) return 1;
  const value = parseInt(match[1], 16);
  const channel = (shift: number) => { const c = ((value >> shift) & 255) / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * channel(16) + 0.7152 * channel(8) + 0.0722 * channel(0);
}

/** Line colours that stay visible on both pale and dark fills. */
export function artStrokes(fill: string) {
  const dark = luminance(fill) < 0.12;
  return { outline: dark ? '#0d0c0b' : '#2e2a27', detail: dark ? '#b9b3aa' : '#2e2a27' };
}
