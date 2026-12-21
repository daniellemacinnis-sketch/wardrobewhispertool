import { router } from "expo-router";
import { useMemo } from "react";
import { FlatList, Pressable, Text, View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Heading, PieceStrip, useTabPadding } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useCapsules, useWardrobe } from "@/lib/store";
import { space } from "@/lib/theme";

export default function CapsulesScreen() {
  const padding = useTabPadding();
  const { capsules } = useCapsules();
  const { items } = useWardrobe();
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={capsules}
      keyExtractor={(capsule) => capsule.id}
      contentContainerStyle={[padding, readable, { paddingHorizontal: space.margin, gap: space.inset }]}
      ListHeaderComponent={
        <View className="gap-item">
          <View>
            <Heading>Capsules</Heading>
            <Text className="text-[15px] text-muted-foreground">Small sets of pieces that all work together.</Text>
          </View>
          <Button onPress={() => router.push("/capsule/new")}>New capsule</Button>
        </View>
      }
      ListEmptyComponent={
        <Text className="py-group text-[17px] leading-[22px] text-muted-foreground">
          Capsules you build will appear here. Try one for a work week or a trip away.
        </Text>
      }
      renderItem={({ item: capsule }) => {
        const pieces = capsule.itemIds.flatMap((id) => byId.get(id) ?? []);
        return (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({ pathname: "/capsule/[id]", params: { id: capsule.id } })}
            className="gap-item rounded-card bg-card p-inset active:opacity-80"
          >
            <View>
              <Heading size={22}>{capsule.name}</Heading>
              <Text className="text-[15px] text-muted-foreground">
                {pieces.length} {pieces.length === 1 ? "piece" : "pieces"}
                {capsule.description ? `. ${capsule.description}` : ""}
              </Text>
            </View>
            <PieceStrip items={pieces} size={56} />
          </Pressable>
        );
      }}
    />
  );
}
