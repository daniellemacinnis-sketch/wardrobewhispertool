import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { z } from "zod";

import { GarmentVisual } from "@/components/wardrobe/GarmentVisual";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/wardrobe/SiteFooter";
import { Badge } from "@/components/ui/badge";
import type { Category, WardrobeItem } from "@/lib/wardrobe/types";
import { decodeSharePayload, type SharedCapsule, type SharedItem } from "@/lib/wardrobe/share";

const searchSchema = z.object({
  d: z.string().optional(),
});

export const Route = createFileRoute("/share/capsule")({
  validateSearch: (search) => searchSchema.parse(search),
  head: ({ match }) => {
    const encoded = (match.search as { d?: string })?.d;
    let title = "Shared capsule: Wardrobe Whisper";
    let description = "A read-only preview of a capsule from Wardrobe Whisper.";
    try {
      const c = encoded ? decodeSharePayload(encoded) : null;
      if (c) {
        title = `${c.name}: Shared capsule`;
        description = c.description || `A ${c.items.length}-piece capsule shared from Wardrobe Whisper.`;
      }
    } catch {
      /* fall through to defaults */
    }
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { name: "robots", content: "noindex" },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: SharedCapsulePage,
});

const CATEGORY_ORDER: Category[] = ["top", "tunic", "bottom", "dress", "layer", "footwear", "accessory"];

function SharedCapsulePage() {
  const { d } = Route.useSearch();

  const capsule = useMemo<SharedCapsule | null>(() => {
    if (!d) return null;
    try {
      return decodeSharePayload(d);
    } catch {
      return null;
    }
  }, [d]);

  if (!capsule) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-16 text-center">
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Wardrobe Whisper
        </div>
        <h1 className="mt-2 font-serif text-3xl">This share link is invalid</h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
          The capsule preview couldn't be decoded. Ask for a fresh link, or head back to the app.
        </p>
        <Button asChild className="mt-6">
          <Link to="/">Open Wardrobe Whisper</Link>
        </Button>
        <SiteFooter showBrand={false} className="mt-12 px-0" />
      </main>
    );
  }

  const items = capsule.items;
  const grouped = CATEGORY_ORDER.map((cat) => ({
    cat,
    pieces: items.filter((i: SharedItem) => i.category === cat),
  })).filter((g) => g.pieces.length);

  return (
    <main className="min-h-dvh bg-background">
      <header className="border-b border-border/60 bg-[oklch(0.98_0.008_90)]/70 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-4">
          <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            Wardrobe Whisper · Shared preview
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/">Open the app</Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-5xl px-5 py-10 sm:py-14">
        <div className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          Capsule
        </div>
        <h1 className="mt-1 font-serif text-4xl leading-tight sm:text-5xl">
          {capsule.name}
        </h1>
        {capsule.description && (
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            {capsule.description}
          </p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <Badge variant="outline">{items.length} pieces</Badge>
          <Badge variant="outline">Read-only preview</Badge>
        </div>

        {grouped.map(({ cat, pieces }) => (
          <section key={cat} className="mt-10">
            <div className="mb-3 text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              {cat}
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {pieces.map((it: SharedItem) => (
                <figure key={it.id} className="card-elevated overflow-hidden">
                  <GarmentVisual item={it as WardrobeItem} />
                  <figcaption className="space-y-1 p-3">
                    <div className="line-clamp-1 text-sm font-medium">{it.name}</div>
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                      {it.color}
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}

        <SiteFooter showBrand={false} className="mt-14 border-border/60 px-0" />
      </section>
    </main>
  );
}
