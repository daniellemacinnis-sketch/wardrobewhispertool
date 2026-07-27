import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Bookmark, Clock, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/wardrobe/AppShell";
import { OutfitCard } from "@/components/wardrobe/OutfitCard";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { useHistory, useWardrobe } from "@/lib/wardrobe/store";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Outfit history — Wardrobe Whisper" },
      {
        name: "description",
        content: "Saved outfits and pieces you've worn recently.",
      },
      { property: "og:title", content: "Outfit history — Wardrobe Whisper" },
      {
        property: "og:description",
        content: "Saved outfits and pieces you've worn recently.",
      },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { items } = useWardrobe();
  const { saved, worn, unsave } = useHistory();
  const itemsById = useMemo(
    () => Object.fromEntries(items.map((i) => [i.id, i])),
    [items],
  );

  return (
    <AppShell>
      <Toaster />
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl">Outfit history</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everything you've saved or logged as worn.
        </p>
      </div>

      <section className="mt-8">
        <SectionTitle icon={<Bookmark className="h-4 w-4" />}>Saved</SectionTitle>
        {saved.length === 0 ? (
          <EmptyBlock message="No saved outfits yet. Save one from the Today screen and it'll live here." />
        ) : (
          <div className="space-y-4">
            {saved.map((e) => (
              <div key={e.outfit.id} className="space-y-2">
                <OutfitCard outfit={e.outfit} itemsById={itemsById} />
                <div className="flex justify-end">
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

      <section className="mt-12">
        <SectionTitle icon={<Clock className="h-4 w-4" />}>Recently worn</SectionTitle>
        {worn.length === 0 ? (
          <EmptyBlock message="Nothing logged as worn yet. Mark an outfit as worn to keep a history." />
        ) : (
          <div className="space-y-4">
            {worn.slice(0, 20).map((e, idx) => (
              <div key={`${e.outfit.id}-${idx}`} className="space-y-1">
                <div className="text-xs uppercase tracking-[0.14em] text-muted-foreground">
                  {e.wornAt ? new Date(e.wornAt).toLocaleDateString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  }) : "Worn"}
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

function EmptyBlock({ message }: { message: string }) {
  return (
    <div className="card-elevated p-8 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}
