import type { WardrobeItem } from "@/lib/wardrobe/types";
import { cn } from "@/lib/utils";
import { SampleTag } from "./SampleLabels";
import { StarterArt } from "./StarterArt";
import { STARTER_ART } from "@/lib/wardrobe/starter-art";
import { Badge } from "@/components/ui/badge";

/**
 * Renders the enhanced flat-lay photo when available, otherwise falls back
 * to an SVG silhouette so demo / partial-photo wardrobes still look composed.
 */
export function GarmentVisual({
  item,
  className,
  frame = "warm",
  showLabel = true,
}: {
  item: WardrobeItem;
  className?: string;
  frame?: "warm" | "flat";
  showLabel?: boolean;
}) {
  if (item.imageUrl) {
    return (
      <div
        className={cn(
          "relative aspect-[4/5] w-full overflow-hidden rounded-xl",
          frame === "warm"
            ? "bg-[oklch(0.965_0.012_85)]"
            : "bg-[oklch(0.98_0.006_90)]",
          className,
        )}
      >
        <img
          src={item.imageUrl}
          alt={item.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain p-2"
        />
        {showLabel && <SampleTag itemIds={[item.id]} className="absolute bottom-2 left-2 text-[10px]" />}
        {showLabel && <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/85 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
          <span
            className="h-2 w-2 rounded-full border border-black/10"
            style={{ background: item.colorHex }}
          />
          {item.category}
        </div>}
      </div>
    );
  }

  // Starter basics are shown as their outline drawing in the piece's own colour.
  if (item.cut && STARTER_ART[item.cut]) {
    return (
      <div
        className={cn("relative aspect-[4/5] w-full overflow-hidden rounded-xl", className)}
        style={{ background: "linear-gradient(155deg, oklch(0.97 0.008 90) 0%, oklch(0.93 0.014 85) 100%)" }}
      >
        <StarterArt cut={item.cut} fill={item.colorHex} title={item.name} className="absolute inset-0 h-full w-full p-[6%]" />
        {showLabel && item.starter && <Badge variant="secondary" className="absolute bottom-2 left-2 text-[10px]">Starter</Badge>}
        {showLabel && <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/85 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
          <span className="h-2 w-2 rounded-full border border-black/10" style={{ background: item.colorHex }} />
          {item.category}
        </div>}
      </div>
    );
  }

  // SVG fallback (kept for user-added items without a photo yet)
  const shape = shapeFor(item);
  const patternId = `pat-${item.id}`;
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
      <svg viewBox="0 0 100 125" className="absolute inset-0 h-full w-full">
        <defs>
          {item.pattern === "print" && (
            <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse">
              <rect width="10" height="10" fill={item.colorHex} />
              <circle cx="3" cy="3" r="1.4" fill="oklch(0.6 0.2 25 / 0.75)" />
              <circle cx="7" cy="7" r="1" fill="oklch(0.55 0.12 130 / 0.7)" />
            </pattern>
          )}
          {item.pattern === "textured" && (
            <pattern id={patternId} width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill={item.colorHex} />
              <path d="M0 3 L6 3" stroke="oklch(0 0 0 / 0.15)" strokeWidth="0.6" />
            </pattern>
          )}
        </defs>
        {shape(patternId, item.pattern === "solid" ? item.colorHex : `url(#${patternId})`)}
      </svg>
      {showLabel && <SampleTag itemIds={[item.id]} className="absolute bottom-2 left-2 text-[10px]" />}
      {showLabel && <div className="absolute right-2 top-2 flex items-center gap-1 rounded-full bg-background/85 px-2 py-1 text-[10px] font-medium uppercase tracking-wider text-muted-foreground backdrop-blur">
        <span
          className="h-2 w-2 rounded-full border border-black/10"
          style={{ background: item.colorHex }}
        />
        {item.category}
      </div>}
    </div>
  );
}

type Shape = (patternId: string, fill: string) => React.ReactNode;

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
    case "tunic":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M28 28 L40 22 Q50 30 60 22 L72 28 L68 45 L74 115 L26 115 L32 45 Z" />
        </g>
      );

    case "layer":
      return (_p, fill) => (
        <g stroke={stroke} strokeWidth={sw} fill={fill}>
          <path d="M18 32 L34 22 L50 30 L66 22 L82 32 L74 48 L70 48 L70 108 L30 108 L30 48 L26 48 Z" />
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
