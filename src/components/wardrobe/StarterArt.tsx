import { ART_LINE_WIDTH, ART_VIEWBOX, STARTER_ART, artStrokes } from '@/lib/wardrobe/starter-art';

/** Flat outline drawing of a starter cut, filled with whatever colour the app passes in. */
export function StarterArt({ cut, fill, className, title }: { cut: string; fill: string; className?: string; title?: string }) {
  const art = STARTER_ART[cut];
  if (!art) return null;
  const { outline, detail } = artStrokes(fill);
  return (
    <svg viewBox={ART_VIEWBOX} className={className} role={title ? 'img' : 'presentation'} aria-label={title} aria-hidden={title ? undefined : true}>
      <g fill={fill} stroke={outline} strokeWidth={ART_LINE_WIDTH} strokeLinejoin="round" strokeLinecap="round">
        {art.body.map((d) => <path key={d} d={d} />)}
      </g>
      <g fill="none" stroke={detail} strokeWidth={ART_LINE_WIDTH} strokeLinejoin="round" strokeLinecap="round">
        {art.lines?.map((d) => <path key={d} d={d} />)}
      </g>
      <g fill={detail}>
        {art.dots?.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} />)}
      </g>
    </svg>
  );
}
