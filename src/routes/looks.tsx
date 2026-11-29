import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { Bookmark, Clock, Trash2, LayoutGrid, Heart } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/wardrobe/AppShell";
import { OutfitCard } from "@/components/wardrobe/OutfitCard";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useHistory, useWardrobe } from "@/lib/wardrobe/store";
import { SavePrintCard } from '@/components/wardrobe/SavePrintCard';

export const Route = createFileRoute("/looks")({
  head: () => ({
    meta: [
      { title: "Looks — Wardrobe Whisper" },
      {
        name: "description",
        content: "Editorial outfit boards you've saved and worn, built from your own wardrobe.",
      },
      { property: "og:title", content: "Looks — Wardrobe Whisper" },
      {
        property: "og:description",
        content: "Editorial outfit boards you've saved and worn, built from your own wardrobe.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LooksPage,
});

function LooksPage() {
  const { items } = useWardrobe();
  const { saved, worn, unsave, toggleFavorite } = useHistory();
  const itemsById = useMemo(
    () => Object.fromEntries(items.map((i) => [i.id, i])),
    [items],
  );
  const sortedSaved = useMemo(
    () =>
      [...saved].sort((a, b) => {
        const fa = a.favorite ? 1 : 0;
        const fb = b.favorite ? 1 : 0;
        if (fa !== fb) return fb - fa;
        return (b.savedAt ?? 0) - (a.savedAt ?? 0);
      }),
    [saved],
  );

  return (
    <AppShell>
      <Toaster />
      <div>
        <div className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          Editorial board
        </div>
        <h1 className="mt-1 font-serif text-3xl sm:text-4xl">Looks</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Saved outfits and the ones you've actually worn — styled from your enhanced wardrobe images.
        </p>
      </div>

      <section className="mt-10">
        <SectionTitle icon={<Bookmark className="h-4 w-4" />}>Saved boards</SectionTitle>
        {sortedSaved.length === 0 ? (
          <EmptyBlock
            title="No looks saved yet"
            body="Head to Today, generate an outfit you like, then tap Save to keep it here as an editorial board."
          />
        ) : (
          <div className="space-y-6">
            {sortedSaved.map((e) => (
              <div key={e.outfit.id} className="space-y-2">
                <OutfitCard outfit={e.outfit} itemsById={itemsById} />
                <div className="flex flex-wrap justify-end gap-1">
                  <SavePrintCard outfit={e.outfit} />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      toggleFavorite(e.outfit.id);
                      toast(e.favorite ? "Removed from favourites." : "Added to favourites.");
                    }}
                  >
                    <Heart
                      className={`mr-1 h-3.5 w-3.5 ${e.favorite ? "fill-rose-500 text-rose-500" : ""}`}
                    />
                    {e.favorite ? "Favourited" : "Favourite"}
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      unsave(e.outfit.id);
                      toast("Removed from saved.");
                    }}
                  >
                    <Trash2 className="mr-1 h-3.5 w-3.5 text-destructive" />
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-14">
        <SectionTitle icon={<Clock className="h-4 w-4" />}>Recently worn</SectionTitle>
        {worn.length === 0 ? (
          <EmptyBlock
            title="Nothing logged yet"
            body="Mark an outfit as worn on Today to build a rotation and unlock insights."
          />
        ) : (
          <div className="space-y-6">
            {worn.slice(0, 20).map((e, idx) => (
              <div key={`${e.outfit.id}-${idx}`} className="space-y-1">
                <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {e.wornAt
                    ? new Date(e.wornAt).toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })
                    : "Worn"}
                </div>
                <OutfitCard outfit={e.outfit} itemsById={itemsById} />
              </div>
            ))}
          </div>
        )}
      </section>
    </AppShell>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-2">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-accent-foreground">
        {icon}
      </span>
      <h2 className="font-serif text-xl">{children}</h2>
    </div>
  );
}

function EmptyBlock({ title, body }: { title: string; body: string }) {
  return (
    <div className="card-elevated flex flex-col items-center gap-3 p-10 text-center">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <LayoutGrid className="h-5 w-5" />
      </div>
      <div className="font-serif text-lg">{title}</div>
      <p className="max-w-sm text-sm text-muted-foreground">{body}</p>
      <Button asChild variant="outline" size="sm" className="mt-1">
        <Link to="/">Go to Today</Link>
      </Button>
    </div>
  );
}
