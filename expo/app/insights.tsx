import { router } from "expo-router";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { GarmentPicture, Heading } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useHistory, useSavedPalette, useWardrobe } from "@/lib/store";
import { space } from "@/lib/theme";
import { CATEGORIES, CATEGORY_LABELS, findGaps } from "@/lib/wardrobe/catalogue";
import { paletteShare } from "@/lib/wardrobe/colour-palette";

export default function InsightsScreen() {
  const insets = useSafeAreaInsets();
  const { items } = useWardrobe();
  const { worn } = useHistory();
  const { palette } = useSavedPalette();

  const counts = useMemo(() => CATEGORIES.map((category) => ({ category, count: items.filter((item) => item.category === category).length })).filter((row) => row.count), [items]);
  const most = Math.max(1, ...counts.map((row) => row.count));
  const share = palette ? paletteShare(items, palette) : null;
  const gaps = useMemo(() => findGaps(items, palette), [items, palette]);
  const mostWorn = useMemo(() => {
    const tally = new Map<string, number>();
    for (const entry of worn) for (const id of entry.outfit.itemIds) tally.set(id, (tally.get(id) ?? 0) + 1);
    return [...tally.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .flatMap(([id, times]) => {
        const item = items.find((entry) => entry.id === id);
        return item ? [{ item, times }] : [];
      });
  }, [worn, items]);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.group }]}
    >
      <View className="gap-item">
        <Heading size={22}>
          {items.length} {items.length === 1 ? "piece" : "pieces"} in your wardrobe
        </Heading>
        {counts.map((row) => (
          <View key={row.category} className="gap-inline" accessible accessibilityLabel={`${CATEGORY_LABELS[row.category]}, ${row.count}`}>
            <View className="flex-row">
              <Text className="flex-1 text-[15px] text-foreground">{CATEGORY_LABELS[row.category]}</Text>
              <Text className="text-[15px] text-muted-foreground" style={{ fontVariant: ["tabular-nums"] }}>
                {row.count}
              </Text>
            </View>
            <View className="h-[8px] overflow-hidden rounded-full bg-muted">
              <View className="h-[8px] rounded-full bg-primary" style={{ width: `${(row.count / most) * 100}%` }} />
            </View>
          </View>
        ))}
      </View>

      <View className="gap-item">
        <Heading size={22}>In your palette</Heading>
        {share && palette ? (
          <>
            <Text className="text-[17px] leading-[22px] text-foreground">
              {share.percent}% of your pieces are in your {palette.name} palette. {share.neutral} are neutral and {share.away} are best away from the face.
            </Text>
            <View className="h-[8px] flex-row overflow-hidden rounded-full bg-muted">
              <View className="h-[8px] bg-primary" style={{ width: `${share.percent}%` }} />
            </View>
          </>
        ) : (
          <>
            <Text className="text-[17px] leading-[22px] text-muted-foreground">Take the Colour palette quiz to see how many of your pieces suit your colouring.</Text>
            <Button variant="tinted" onPress={() => router.push("/colour-palette")}>
              Find my palette
            </Button>
          </>
        )}
      </View>

      <View className="gap-item">
        <Heading size={22}>Worn most</Heading>
        {mostWorn.length ? (
          <View className="flex-row gap-stack">
            {mostWorn.map(({ item, times }) => (
              <View key={item.id} style={{ width: "23%" }}>
                <GarmentPicture item={item} />
                <Text className="mt-inline text-[13px] text-muted-foreground">
                  {times} {times === 1 ? "wear" : "wears"}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text className="text-[17px] leading-[22px] text-muted-foreground">Mark looks as worn on Today and your most worn pieces will appear here.</Text>
        )}
      </View>

      <View className="gap-item">
        <Heading size={22}>Missing pieces</Heading>
        {gaps.length ? (
          <View className="rounded-card bg-card px-inset">
            {gaps.map((gap, index) => (
              <View key={gap} className={`min-h-[44px] justify-center ${index < gaps.length - 1 ? "border-b-hairline border-border" : ""}`}>
                <Text className="text-[17px] text-foreground">{gap}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text className="text-[17px] leading-[22px] text-muted-foreground">Your wardrobe covers the everyday essentials.</Text>
        )}
      </View>
    </ScrollView>
  );
}
