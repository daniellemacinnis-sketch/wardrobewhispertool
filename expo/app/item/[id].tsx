import { router, useLocalSearchParams } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { GarmentPicture, Heading, pieceTag } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { photosAvailable, pickPhoto } from "@/lib/photos";
import { useSavedPalette, useWardrobe } from "@/lib/store";
import { space } from "@/lib/theme";
import { CATEGORY_LABELS } from "@/lib/wardrobe/catalogue";
import { BADGE_LABELS, paletteBadge } from "@/lib/wardrobe/colour-palette";

const SEASONS = { all: "All year", warm: "Warm weather", mild: "Mild weather", cold: "Cold weather" } as const;
const FORMALITY = { casual: "Casual", "smart-casual": "Smart casual", polished: "Polished" } as const;
const WARMTH = { light: "Light", medium: "Medium", warm: "Warm" } as const;

export default function ItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { items, updateItem, restoreItems, removeItem, toggleFavorite } = useWardrobe();
  const { palette } = useSavedPalette();
  const item = items.find((entry) => entry.id === id);

  if (!item) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background p-margin">
        <Text className="text-[17px] text-muted-foreground">This piece is no longer in your wardrobe.</Text>
        <Button onPress={() => router.back()}>Back to wardrobe</Button>
      </View>
    );
  }

  const tag = pieceTag(item);
  const facts: [string, string][] = [
    ["Category", CATEGORY_LABELS[item.category]],
    ["Colour", item.color.charAt(0).toUpperCase() + item.color.slice(1)],
    ["Season", SEASONS[item.season]],
    ["Warmth", WARMTH[item.warmth]],
    ["Dress level", FORMALITY[item.formality]],
  ];
  if (palette) facts.push(["Palette", BADGE_LABELS[paletteBadge(item.colorHex, palette)]]);

  const replacePhoto = async () => {
    const photo = await pickPhoto("library");
    if (!photo) return;
    updateItem(item.id, { imageUrl: photo, starter: false });
    toast.show({ message: "Photo added" });
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}
    >
      <View className="w-[70%] self-center">
        <GarmentPicture item={item} className="rounded-card" />
      </View>
      <View>
        <Heading size={28}>{item.name}</Heading>
        {tag ? <Text className="text-[15px] text-muted-foreground">{tag === "Sample" ? "Sample piece" : "Starter piece, shown as a drawing"}</Text> : null}
        {item.notes ? <Text className="mt-stack text-[17px] leading-[22px] text-foreground">{item.notes}</Text> : null}
      </View>
      <View className="rounded-card bg-card px-inset">
        {facts.map(([label, value], index) => (
          <View key={label} className={`min-h-[44px] flex-row items-center ${index < facts.length - 1 ? "border-b-hairline border-border" : ""}`}>
            <Text className="flex-1 text-[17px] text-foreground">{label}</Text>
            <Text className="text-[17px] text-muted-foreground">{value}</Text>
          </View>
        ))}
      </View>
      <View className="rounded-card bg-card px-inset py-inline">
        <Toggle label="Favourite" value={!!item.favorite} onChange={() => toggleFavorite(item.id)} />
      </View>
      {photosAvailable ? (
        <Button variant="tinted" onPress={replacePhoto}>
          {item.imageUrl ? "Change photo" : "Replace with my photo"}
        </Button>
      ) : (
        <Text className="text-[15px] text-muted-foreground">Update the app to add photos.</Text>
      )}
      <Button
        variant="ghost"
        onPress={() => {
          const before = items;
          removeItem(item.id);
          router.back();
          toast.show({ message: `${item.name} removed`, action: { label: "Undo", onPress: () => restoreItems(before) } });
        }}
      >
        Remove from wardrobe
      </Button>
    </ScrollView>
  );
}
