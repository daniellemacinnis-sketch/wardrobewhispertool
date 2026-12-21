import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Heading, OutfitBoard, PieceStrip } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useCapsules, useHistory, usePreferences, useTodaySelections, useWardrobe } from "@/lib/store";
import { serif, space } from "@/lib/theme";
import { generateOutfit, outfitSignature } from "@/lib/wardrobe/generator";
import type { Outfit } from "@/lib/wardrobe/types";

export default function CapsuleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { capsules, removeCapsule, restoreCapsules } = useCapsules();
  const { items } = useWardrobe();
  const { prefs } = usePreferences();
  const { selections } = useTodaySelections();
  const { saved, save } = useHistory();
  const capsule = capsules.find((entry) => entry.id === id);
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const pieces = useMemo(() => (capsule ? capsule.itemIds.flatMap((pieceId) => byId.get(pieceId) ?? []) : []), [capsule, byId]);

  // Up to three different looks made only from this capsule's pieces.
  const looks = useMemo(() => {
    const out: Outfit[] = [];
    const seen = new Set<string>();
    for (let seed = 1; seed <= 12 && out.length < 3; seed++) {
      const outfit = generateOutfit({ items: pieces, ...selections, prefs, seed, avoidSignatures: seen });
      if (!outfit) continue;
      const signature = outfitSignature(outfit);
      if (seen.has(signature)) continue;
      seen.add(signature);
      out.push(outfit);
    }
    return out;
  }, [pieces, selections, prefs]);

  if (!capsule) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background p-margin">
        <Text className="text-[17px] text-muted-foreground">This capsule has been removed.</Text>
        <Button onPress={() => router.back()}>Back to capsules</Button>
      </View>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}
    >
      <View>
        <Heading>{capsule.name}</Heading>
        <Text className="text-[15px] text-muted-foreground">
          {pieces.length} {pieces.length === 1 ? "piece" : "pieces"}
          {capsule.description ? `. ${capsule.description}` : ""}
        </Text>
      </View>
      <OutfitBoard items={pieces} onPressItem={(item) => router.push({ pathname: "/item/[id]", params: { id: item.id } })} />
      <Heading size={22}>Looks from this capsule</Heading>
      {looks.length ? (
        looks.map((outfit) => {
          const isSaved = saved.some((entry) => entry.outfit.id === outfit.id);
          return (
            <View key={outfit.id} className="gap-item rounded-card bg-card p-inset">
              <PieceStrip items={outfit.itemIds.flatMap((pieceId) => byId.get(pieceId) ?? [])} size={56} />
              <Text className="text-[17px] leading-[24px] text-foreground" style={{ fontFamily: serif.regular }}>
                {outfit.rationale}
              </Text>
              <Button variant="tinted" disabled={isSaved} onPress={() => save(outfit)}>
                {isSaved ? "Saved to Looks" : "Save this look"}
              </Button>
            </View>
          );
        })
      ) : (
        <Text className="text-[17px] leading-[22px] text-muted-foreground">Add a top, a bottom and shoes, or a dress and shoes, and looks will appear here.</Text>
      )}
      <Button
        variant="ghost"
        onPress={() => {
          const before = capsules;
          removeCapsule(capsule.id);
          router.back();
          toast.show({ message: `${capsule.name} removed`, action: { label: "Undo", onPress: () => restoreCapsules(before) } });
        }}
      >
        Remove capsule
      </Button>
    </ScrollView>
  );
}
