import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";

import { AppShell } from "@/components/wardrobe/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { usePreferences } from "@/lib/wardrobe/store";
import type { Weather } from "@/lib/wardrobe/types";
import { AccountPanel } from "@/components/wardrobe/AccountPanel";
import { ManageShares } from '@/components/wardrobe/ManageShares';

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — Wardrobe Whisper" },
      {
        name: "description",
        content: "Your styling preferences, comfort priority and default Melbourne weather.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "Settings — Wardrobe Whisper" },
      {
        property: "og:description",
        content: "Your styling preferences, comfort priority and default Melbourne weather.",
      },
    ],
  }),
  component: SettingsPage,
});

const WEATHERS: Weather[] = ["Cold", "Mild", "Warm", "Rainy"];

function SettingsPage() {
  const { prefs, update, ready } = usePreferences();
  const [newColor, setNewColor] = useState("");

  if (!ready) return <AppShell><div className="p-6 text-muted-foreground">Loading…</div></AppShell>;

  const addColor = () => {
    const c = newColor.trim().toLowerCase();
    if (!c) return;
    if (prefs.preferredColors.some((x) => x.toLowerCase() === c)) {
      setNewColor("");
      return;
    }
    update({ preferredColors: [...prefs.preferredColors, c] });
    setNewColor("");
  };

  const removeColor = (c: string) => {
    update({ preferredColors: prefs.preferredColors.filter((x) => x !== c) });
  };

  return (
    <AppShell>
      <Toaster />
      <div>
        <h1 className="font-serif text-3xl sm:text-4xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Tune the recommendations to your taste.
        </p>
      </div>

      <div className="mt-8 space-y-5">
        <AccountPanel />
        <ManageShares />
        <Card title="Preferred colours" description="Suggestions lean towards these.">
          <div className="flex flex-wrap gap-2">
            {prefs.preferredColors.map((c) => (
              <span
                key={c}
                className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-sm text-secondary-foreground"
              >
                {c}
                <button
                  aria-label={`Remove ${c}`}
                  className="rounded-full p-0.5 hover:bg-black/10"
                  onClick={() => removeColor(c)}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
            {prefs.preferredColors.length === 0 && (
              <span className="text-sm text-muted-foreground">
                No preferred colours yet.
              </span>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            <Input
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              placeholder="add a colour, e.g. camel"
              onKeyDown={(e) => e.key === "Enter" && addColor()}
            />
            <Button onClick={addColor} variant="outline">Add</Button>
          </div>
        </Card>

        <Card title="Disliked combinations" description="Freeform notes the stylist should avoid.">
          <Textarea
            rows={3}
            value={prefs.dislikedCombos}
            onChange={(e) => update({ dislikedCombos: e.target.value })}
            placeholder="e.g. no denim with the poncho, avoid double black on humid days"
          />
        </Card>

        <Card title="Comfort priority" description="How much comfort trumps polish on close calls.">
          <Select
            value={prefs.comfortPriority}
            onValueChange={(v) => update({ comfortPriority: v as "low" | "medium" | "high" })}
          >
            <SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low — polish first</SelectItem>
              <SelectItem value="medium">Medium — balanced</SelectItem>
              <SelectItem value="high">High — comfort first</SelectItem>
            </SelectContent>
          </Select>
        </Card>

        <Card title="Default Melbourne weather" description="Pre-selected on the Today screen.">
          <Select
            value={prefs.defaultWeather}
            onValueChange={(v) => update({ defaultWeather: v as Weather })}
          >
            <SelectTrigger className="max-w-xs"><SelectValue /></SelectTrigger>
            <SelectContent>
              {WEATHERS.map((w) => (
                <SelectItem key={w} value={w}>{w}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Card>

        <div className="pt-2">
          <Button onClick={() => toast("Preferences saved.")}>Done</Button>
        </div>
      </div>
    </AppShell>
  );
}

function Card({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card-elevated p-5 sm:p-6">
      <div className="mb-3">
        <Label className="font-serif text-lg font-medium">{title}</Label>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {children}
    </section>
  );
}
