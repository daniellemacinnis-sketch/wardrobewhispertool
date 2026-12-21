import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { AccountNotice, Chip, GarmentPicture, Heading, pieceTag, useTabPadding } from "@/components/wardrobe/parts";
import { READABLE_WIDTH } from "@/lib/layout";
import { useSavedPalette, useWardrobe } from "@/lib/store";
import { space } from "@/lib/theme";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/wardrobe/catalogue";
import { BADGE_LABELS, paletteBadge, type PaletteBadge } from "@/lib/wardrobe/colour-palette";
import type { Category, WardrobeItem } from "@/lib/wardrobe/types";

type Filter = "all" | Category | PaletteBadge;
const BADGES: PaletteBadge[] = ["in", "neutral", "away"];

export default function WardrobeScreen() {
  const padding = useTabPadding();
  const toast = useToast();
  const { items, ready, hasSample, clearSample, restoreItems } = useWardrobe();
  const { palette } = useSavedPalette();
  const [filter, setFilter] = useState<Filter>("all");

  const used = useMemo(() => CATEGORIES.filter((category) => items.some((item) => item.category === category)), [items]);
  const shown = useMemo(() => {
    if (filter === "all") return items;
    if (palette && BADGES.includes(filter as PaletteBadge)) return items.filter((item) => paletteBadge(item.colorHex, palette) === filter);
    return items.filter((item) => item.category === filter);
  }, [items, filter, palette]);

  const header = (
    <View className="mb-item gap-item">
      <View className="px-margin">
        <Heading>Wardrobe</Heading>
        <Text className="text-[15px] text-muted-foreground">
          {items.length} {items.length === 1 ? "piece" : "pieces"}
        </Text>
      </View>
      <AccountNotice />
      <View className="flex-row gap-stack px-margin">
        <Button className="flex-1" onPress={() => router.push("/add-piece")}>
          Add a photo
        </Button>
        <Button variant="tinted" className="flex-1" onPress={() => router.push("/starter-basics")}>
          Add basics
        </Button>
      </View>
      {hasSample ? (
        <View className="flex-row items-center gap-stack px-margin">
          <Text className="flex-1 text-[15px] text-muted-foreground">Pieces marked Sample are examples.</Text>
          <Button
            variant="ghost"
            onPress={() => {
              const before = items;
              clearSample();
              toast.show({ message: "Sample clothes cleared", action: { label: "Undo", onPress: () => restoreItems(before) } });
            }}
          >
            Clear sample clothes
          </Button>
        </View>
      ) : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
        <Chip label="All" selected={filter === "all"} onPress={() => setFilter("all")} />
        {palette ? BADGES.map((badge) => <Chip key={badge} label={BADGE_LABELS[badge]} selected={filter === badge} onPress={() => setFilter(badge)} />) : null}
        {used.map((category) => (
          <Chip key={category} label={CATEGORY_LABELS[category]} selected={filter === category} onPress={() => setFilter(category)} />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={shown}
      keyExtractor={(item) => item.id}
      numColumns={3}
      ListHeaderComponent={header}
      ListEmptyComponent={
        <View className="gap-item px-margin py-group">
          <Text className="text-[17px] text-muted-foreground">
            {items.length ? "No pieces match this filter." : ready ? "Your pieces will appear here. Start with a photo or tick the basics you own." : ""}
          </Text>
        </View>
      }
      columnWrapperStyle={{ gap: space.stack, paddingHorizontal: space.margin }}
      contentContainerStyle={[padding, { gap: space.item, width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" }]}
      renderItem={({ item }) => <Tile item={item} badge={palette ? BADGE_LABELS[paletteBadge(item.colorHex, palette)] : ""} />}
    />
  );
}

function Tile({ item, badge }: { item: WardrobeItem; badge: string }) {
  const tag = pieceTag(item);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[item.name, tag, badge].filter(Boolean).join(", ")}
      onPress={() => router.push({ pathname: "/item/[id]", params: { id: item.id } })}
      style={{ flex: 1, maxWidth: "32%" }}
      className="active:opacity-80"
    >
      <View>
        <GarmentPicture item={item} />
        {tag ? (
          <View className="absolute left-[6px] top-[6px] rounded-full bg-background/90 px-stack py-[2px]">
            <Text className="text-[11px] font-semibold text-foreground">{tag}</Text>
          </View>
        ) : null}
      </View>
      <Text numberOfLines={2} className="mt-inline text-[13px] text-foreground">
        {item.name}
      </Text>
      {badge ? <Text className="text-[12px] text-muted-foreground">{badge}</Text> : null}
    </Pressable>
  );
}
