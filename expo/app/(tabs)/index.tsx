import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { AccountNotice, ChoiceRow, Heading, OutfitBoard, SwingTag, useTabPadding } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { recentWornSignatures, useHistory, usePreferences, useSavedPalette, useTodaySelections, useWardrobe } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { faceFriendlyIds } from "@/lib/wardrobe/colour-palette";
import { generateOutfit } from "@/lib/wardrobe/generator";
import { greetingForHour } from "@/lib/wardrobe/greeting";
import type { Mood, Occasion, WardrobeItem, Weather } from "@/lib/wardrobe/types";

const OCCASIONS: Occasion[] = ["Work", "Client meeting", "Casual", "Dinner", "Travel"];
const WEATHERS: Weather[] = ["Cold", "Mild", "Warm", "Rainy"];
const MOODS: Mood[] = ["Polished", "Relaxed", "Creative", "Minimal"];

export default function TodayScreen() {
  const c = useThemeColors();
  const padding = useTabPadding();
  const toast = useToast();
  const { items } = useWardrobe();
  const { prefs } = usePreferences();
  const { selections, update } = useTodaySelections();
  const { saved, worn, save, unsave, markWorn, unmarkWorn } = useHistory();
  const { palette, favour, setFavour } = useSavedPalette();
  const [seed, setSeed] = useState(() => Math.floor(Date.now() / 86_400_000));

  const outfit = useMemo(
    () =>
      generateOutfit({
        items,
        ...selections,
        prefs,
        seed,
        avoidSignatures: recentWornSignatures(worn),
        preferNearFace: palette && favour ? faceFriendlyIds(items, palette) : undefined,
      }),
    // Worn looks are read when the look is made, so marking this one worn does not swap it out.
    [items, selections.occasion, selections.weather, selections.mood, prefs.comfortPriority, seed, palette, favour],
  );

  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const pieces = outfit ? outfit.itemIds.flatMap((id) => byId.get(id) ?? []) : [];
  const isSaved = !!outfit && saved.some((entry) => entry.outfit.id === outfit.id);
  const isWorn = !!outfit && worn.some((entry) => entry.outfit.id === outfit.id);
  const today = new Date();

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[padding, readable]}>
      <View className="flex-row items-start px-margin">
        <View className="flex-1">
          <Text className="text-[15px] text-muted-foreground">
            {greetingForHour(today.getHours())}. {today.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long" })}
          </Text>
          <Heading>Today</Heading>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          onPress={() => router.push("/settings")}
          className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
        >
          <SymbolView {...symbolProps("gearshape")} size={24} tintColor={c.foreground} />
        </Pressable>
      </View>

      <View className="mt-stack">
        <AccountNotice />
      </View>

      <View className="mt-inset gap-stack">
        <ChoiceRow label="Occasion" options={OCCASIONS} value={selections.occasion} onChange={(occasion) => update({ occasion })} />
        <ChoiceRow label="Weather" options={WEATHERS} value={selections.weather} onChange={(weather) => update({ weather })} />
        <ChoiceRow label="Mood" options={MOODS} value={selections.mood} onChange={(mood) => update({ mood })} />
      </View>

      {palette ? (
        <View className="mt-stack px-margin">
          <Toggle label="Favour my palette near my face" value={favour} onChange={setFavour} />
        </View>
      ) : null}

      {outfit && pieces.length ? (
        <View className="mt-group gap-inset px-margin">
          <OutfitBoard items={pieces} onPressItem={(item: WardrobeItem) => router.push({ pathname: "/item/[id]", params: { id: item.id } })} />
          <SwingTag title={isWorn ? "Worn today. Kept in Looks." : "Why it works"}>{outfit.rationale}</SwingTag>
          <View className="flex-row gap-stack">
            <Button
              className="flex-1 min-h-[52px]"
              disabled={isWorn}
              onPress={() => {
                markWorn(outfit);
                toast.show({ message: "Marked as worn today", action: { label: "Undo", onPress: () => unmarkWorn(outfit.id) } });
              }}
            >
              {isWorn ? "Worn today" : "Wear this"}
            </Button>
            <Button variant="tinted" className="flex-1 min-h-[52px]" onPress={() => setSeed((value) => value + 1)}>
              Another look
            </Button>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isSaved ? "Remove from saved looks" : "Save this look"}
              onPress={() => (isSaved ? unsave(outfit.id) : save(outfit))}
              className="min-h-[52px] min-w-[52px] items-center justify-center rounded-control bg-muted active:opacity-70"
            >
              <SymbolView {...symbolProps(isSaved ? "heart.fill" : "heart")} size={24} tintColor={c.primary} />
            </Pressable>
          </View>
        </View>
      ) : (
        <View className="mt-group gap-item px-margin">
          <Heading size={22}>No look for these choices yet</Heading>
          <Text className="text-[17px] leading-[22px] text-muted-foreground">Add a top, a bottom and shoes, or a dress and shoes, and a look appears here.</Text>
          <Button onPress={() => router.push("/starter-basics")}>Add basics</Button>
        </View>
      )}
    </ScrollView>
  );
}
