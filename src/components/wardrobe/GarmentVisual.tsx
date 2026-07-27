import type { WardrobeItem } from "@/lib/wardrobe/types";
import { cn } from "@/lib/utils";

/**
 * Illustrative silhouette + swatch card for a garment. Uses the item's
 * colorHex and pattern instead of a photo (source photos not provided).
 */
export function GarmentVisual({
  item,
  className,
}: {
  item: WardrobeItem;
  className?: string;
}) {
  const shape = shapeFor(item);
  const patternId = `pat-${item.id}`;
  const isLight = isLightColor(item.colorHex);

  return (
    <div
      className={cn(
        "relative aspect-[4/5] w-full overflow-hidden rounded-xl",
        className,
      )}
      style={{
        background:
          "linear-gradient(155deg, oklch(0.97 0.008 90) 0%, oklch(0.93 0.014 85) 100%)",
      }}
    >
      {/* subtle grain */}
      <div
        className="absolute inset-0 opacity-[0.35] mix-blend-multiply"
        style={{
          background:
            "radial-gradient(1200px 400px at 20% 0%, oklch(0.98 0.02 80 / 0.6), transparent 60%)",
        }}
      />
      <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full">
        <defs>
          {item.pattern === "print" && (
            <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill={item.colorHex} />
              <circle cx="3" cy="3" r="1.4" fill="oklch(0.6 0.2 25 / 0.75)" />
              <circle cx="7" cy="7" r="1" fill="oklch(0.55 0.12 130 / 0.7)" />
              <circle cx="8" cy="2" r="0.8" fill="oklch(0.95 0.06 90 / 0.9)" />
            </pattern>
          )}
          {item.pattern === "textured" && (
            <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill={item.colorHex} />
              <path d="M0 3 L6 3" stroke="oklch(0 0 0 / 0.15)" strokeWidth="0.6" />
              <path d="M3 0 L3 6" stroke="oklch(1 0 0 / 0.08)" strokeWidth="0.6" />
            </pattern>
          )}
        </defs>
        {shape(patternId, item.pattern === "solid" ? item.colorHex : `url(#${patternId})`, isLight)}
      </svg>
      <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/80 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
        <span
          className="h-2 w-2 rounded-full border border-black/10"
          style={{ background: item.colorHex }}
        />
        {item.category}
      </div>
    </div>
  );
}

function isLightColor(hex: string): boolean {
  if (!hex.startsWith("#")) return false;
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 170;
}

type Shape = (patternId: string, fill: string, isLight: boolean) => React.ReactNode;

function shapeFor(item: WardrobeItem): Shape {
  const stroke = "oklch(0.24 0.012 60 / 0.5)";
  const sw = 0.6;
  switch (item.category) {
    case "top":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M20 30 L35 22 Q50 32 65 22 L80 30 L72 45 L68 45 L68 95 L32 95 L32 45 L28 45 Z" />
        </g>
      );
    case "bottom":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M32 25 L68 25 L70 55 L60 115 L52 115 L50 62 L48 62 L46 115 L38 115 L30 55 Z" />
        </g>
      );
    case "dress":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M28 28 L40 22 Q50 30 60 22 L72 28 L68 45 L74 115 L26 115 L32 45 Z" />
        </g>
      );
    case "layer":
      return (_p, fill, isLight) => (
        <g stroke={stroke} strokeWidth={sw}>
          <path
            d="M18 32 L34 22 L50 30 L66 22 L82 32 L74 48 L70 48 L70 108 L30 108 L30 48 L26 48 Z"
            fill={fill}
          />
          <line x1="50" y1="30" x2="50" y2="108" stroke={isLight ? "oklch(0 0 0 / 0.3)" : "oklch(1 0 0 / 0.3)"} strokeWidth={0.8} />
        </g>
      );
    case "accessory":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M20 45 Q35 30 50 45 Q65 60 80 45 L82 60 Q65 78 50 62 Q35 78 18 60 Z" />
        </g>
      );
    case "footwear":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M20 78 L20 92 Q20 100 30 100 L78 100 Q86 100 86 92 L86 84 Q70 82 55 78 Q40 74 20 78 Z" />
        </g>
      );
  }
}
