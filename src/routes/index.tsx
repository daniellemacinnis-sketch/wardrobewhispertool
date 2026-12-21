import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Sparkles, RefreshCcw, Bookmark, CheckCircle2 } from "lucide-react";

import { AppShell } from "@/components/wardrobe/AppShell";
import { OutfitCard } from "@/components/wardrobe/OutfitCard";
import { WeekPlanner } from "@/components/wardrobe/WeekPlanner";
import { SavePrintCard } from '@/components/wardrobe/SavePrintCard';
import { HomeTools, HomeInspiration, HomeIntroduction, HomeColourPalette } from '@/components/wardrobe/HomeExtras';
import { FirstWinChecklist } from '@/components/wardrobe/FirstWinChecklist';
import { StarterPhotoPrompt } from '@/components/wardrobe/StarterPhotoPrompt';
import { StarterOnboarding } from '@/components/wardrobe/StarterOnboarding';
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";
import { greetingForHour } from "@/lib/wardrobe/greeting";

import { generateOutfit } from "@/lib/wardrobe/generator";
import {
  getRecentWornSignatures,
  useHistory,
  usePreferences,
  useTodaySelections,
  useWardrobe,
  recordFirstOutfit,
} from "@/lib/wardrobe/store";
import type { Mood, Occasion, Outfit, Weather } from "@/lib/wardrobe/types";
import { useSavedPalette, useToolState } from "@/lib/wardrobe/tools";
import { FAVOUR_PALETTE_KEY, faceFriendlyIds } from "@/lib/wardrobe/colour-palette";

const OCCASIONS: Occasion[] = ["Work", "Client meeting", "Casual", "Dinner", "Travel"];
const WEATHERS: Weather[] = ["Cold", "Mild", "Warm", "Rainy"];
const MOODS: Mood[] = ["Polished", "Relaxed", "Creative", "Minimal"];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wardrobe Whisper: What should I wear today?" },
      {
        name: "description",
        content:
          "Your personal styling desk: plan outfits, discover your style and find inspiration from your wardrobe.",
      },
      { property: "og:title", content: "Wardrobe Whisper: What should I wear today?" },
      {
        property: "og:description",
        content: "Your personal styling desk: plan outfits, discover your style and find inspiration from your wardrobe.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { items, ready } = useWardrobe();
  const { prefs } = usePreferences();
  const { save, markWorn } = useHistory();
  const { selections, update: updateToday } = useTodaySelections();

  const { occasion, weather, mood } = selections;
  const setOccasion = (v: Occasion) => updateToday({ occasion: v });
  const setWeather = (v: Weather) => updateToday({ weather: v });
  const setMood = (v: Mood) => updateToday({ mood: v });
  const [outfit, setOutfit] = useState<Outfit | null>(null);
  const [ignoreRecent, setIgnoreRecent] = useState(false);
  const { palette } = useSavedPalette();
  const [favourSetting, setFavourPalette] = useToolState(FAVOUR_PALETTE_KEY, false);
  const favourPalette = Boolean(palette) && favourSetting;
  const preferNearFace = useMemo(
    () => (palette && favourPalette ? faceFriendlyIds(items, palette) : undefined),
    [items, palette, favourPalette],
  );

  const itemsById = useMemo(
    () => Object.fromEntries(items.map((i) => [i.id, i])),
    [items],
  );

  const suggest = () => {
    const avoid = ignoreRecent ? new Set<string>() : getRecentWornSignatures(7);
    const next = generateOutfit({
      items,
      occasion,
      weather,
      mood,
      prefs,
      avoidSignatures: avoid,
      preferNearFace,
    });
    if (!next) {
      toast("Not enough items to build that outfit yet. Add a few more pieces.");
      return;
    }
    setOutfit(next);
    recordFirstOutfit();
  };

  return (
    <AppShell>
      <Toaster />
      <section className="-mx-4 space-y-2 border-y border-secondary bg-secondary/50 px-4 py-6 sm:-mx-6 sm:px-6">
        <TimeGreeting />
        <h1 className="font-serif text-3xl leading-tight sm:text-5xl">
          What should I wear today?
        </h1>
        <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
          A fresh day. A look that feels like you.
        </p>
      </section>

      <FirstWinChecklist itemCount={items.length} />
      <div className="mt-6 empty:hidden"><StarterOnboarding /></div>
      <HomeInspiration />
      <HomeColourPalette />
      <HomeIntroduction />
      <HomeTools />
      <div className="mt-8">
      <Tabs defaultValue="today" className="min-w-0">
        <TabsList>
          <TabsTrigger value="today">Today</TabsTrigger>
          <TabsTrigger value="week">Week</TabsTrigger>
        </TabsList>

        <TabsContent value="today" className="mt-6 space-y-8">
          <section className="space-y-6 border-y border-border bg-accent/20 px-4 py-6 sm:px-5">
            <ChipRow label="Occasion" options={OCCASIONS} value={occasion} onChange={setOccasion} />
            <ChipRow label="Weather" options={WEATHERS} value={weather} onChange={setWeather} />
            <ChipRow label="Mood" options={MOODS} value={mood} onChange={setMood} />

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border accent-foreground"
                  checked={ignoreRecent}
                  onChange={(e) => setIgnoreRecent(e.target.checked)}
                />
                Allow repeats from the last 7 days
              </label>
              <label className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-border accent-foreground"
                  checked={favourPalette}
                  disabled={!palette || !ready}
                  onChange={(e) => setFavourPalette(e.target.checked)}
                />
                Favour my palette near my face
                {!palette && <Link to="/colour-palette" className="underline underline-offset-4">Find my colour palette first</Link>}
              </label>
              </div>
              <Button size="lg" onClick={suggest} disabled={!ready} className="sm:w-auto">
                <Sparkles className="mr-2 h-4 w-4" />
                Suggest an outfit
              </Button>
            </div>
          </section>

          <section>
            {outfit ? (
              <div className="space-y-4">
                <OutfitCard outfit={outfit} itemsById={itemsById} />
                <StarterPhotoPrompt outfit={outfit} itemsById={itemsById} />
                <div className="flex flex-wrap gap-2">
                  <SavePrintCard outfit={outfit} />
                  <Button variant="secondary" onClick={suggest}>
                    <RefreshCcw className="mr-2 h-4 w-4" /> Try another
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      save({ outfit });
                      toast("Saved to your outfits.");
                    }}
                  >
                    <Bookmark className="mr-2 h-4 w-4" /> Save outfit
                  </Button>
                  <Button
                    onClick={() => {
                      markWorn({ outfit });
                      toast("Nice, logged as worn today.");
                    }}
                  >
                    <CheckCircle2 className="mr-2 h-4 w-4" /> Mark as worn
                  </Button>
                </div>
              </div>
            ) : (
              <EmptyDashboard />
            )}
          </section>
        </TabsContent>

        <TabsContent value="week" className="mt-6">
          <div className="mb-4 text-sm text-muted-foreground">
            Plan outfits for the week. Tap an empty day to generate a look, drag any planned look onto another day to swap.
          </div>
          <WeekPlanner occasion={occasion} weather={weather} mood={mood} preferNearFace={preferNearFace} />
        </TabsContent>
      </Tabs>
      </div>

    </AppShell>
  );
}

function TimeGreeting() {
  const [greeting, setGreeting] = useState("Good morning");
  useEffect(() => {
    const update = () => setGreeting(greetingForHour(new Date().getHours()));
    update();
    const interval = window.setInterval(update, 60_000);
    return () => window.clearInterval(interval);
  }, []);
  return <div className="text-sm font-medium text-secondary-foreground">{greeting}. Let&apos;s find something you&apos;ll love wearing today.</div>;
}

function EmptyDashboard() {
  return (
    <div className="card-elevated flex flex-col items-center gap-3 p-10 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <Sparkles className="h-6 w-6" />
      </div>
      <div className="font-serif text-xl">No outfit yet</div>
      <p className="max-w-sm text-sm text-muted-foreground">
        Choose an occasion, weather and mood above, then press{" "}
        <span className="font-medium text-foreground">Suggest an outfit</span> to see a
        combination from your wardrobe.
      </p>
    </div>
  );
}

function ChipRow<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div>
      <div className="mb-2 text-xs uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = opt === value;
          return (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(opt)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-sm transition-all",
                active
                  ? "border-primary bg-primary text-primary-foreground shadow-soft"
                  : "border-border bg-background text-foreground/80 hover:border-foreground/40 hover:text-foreground",
              )}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
