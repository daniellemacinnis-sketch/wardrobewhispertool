import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Heading, PieceStrip, useTabPadding } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useHistory, useWardrobe } from "@/lib/store";
import { serif, space } from "@/lib/theme";

type View_ = "saved" | "worn";

export default function LooksScreen() {
  const padding = useTabPadding();
  const toast = useToast();
  const { saved, worn, unsave, restoreSaved } = useHistory();
  const { items } = useWardrobe();
  const [view, setView] = useState<View_>("saved");
  const byId = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const entries = view === "saved" ? saved : worn;

  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      data={entries}
      keyExtractor={(entry, index) => `${entry.outfit.id}-${entry.wornAt ?? entry.savedAt ?? index}`}
      contentContainerStyle={[padding, readable, { paddingHorizontal: space.margin, gap: space.inset }]}
      ListHeaderComponent={
        <View className="gap-item">
          <Heading>Looks</Heading>
          <SegmentedControl
            options={[
              { label: `Saved (${saved.length})`, value: "saved" },
              { label: `Worn (${worn.length})`, value: "worn" },
            ]}
            value={view}
            onChange={setView}
          />
        </View>
      }
      ListEmptyComponent={
        <View className="gap-item py-group">
          <Text className="text-[17px] leading-[22px] text-muted-foreground">
            {view === "saved" ? "Looks you save with the heart on Today will appear here." : "Looks you mark as worn on Today will appear here."}
          </Text>
          <Button variant="tinted" onPress={() => router.navigate("/")}>
            See today's look
          </Button>
        </View>
      }
      renderItem={({ item: entry }) => {
        const pieces = entry.outfit.itemIds.flatMap((id) => byId.get(id) ?? []);
        const when = new Date(entry.wornAt ?? entry.savedAt ?? entry.outfit.createdAt).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
        const facts = [entry.outfit.occasion, entry.outfit.weather, entry.outfit.mood].filter(Boolean).join(", ");
        return (
          <View className="gap-item rounded-card bg-card p-inset">
            <PieceStrip items={pieces} size={56} />
            <Text className="text-[17px] leading-[24px] text-foreground" style={{ fontFamily: serif.regular }}>
              {entry.outfit.rationale}
            </Text>
            <View className="flex-row items-center gap-stack">
              <Text className="flex-1 text-[13px] text-muted-foreground">
                {view === "saved" ? "Saved" : "Worn"} {when}
                {facts ? `. ${facts}` : ""}
              </Text>
              {view === "saved" ? (
                <Button
                  variant="ghost"
                  onPress={() => {
                    const before = saved;
                    unsave(entry.outfit.id);
                    toast.show({ message: "Look removed", action: { label: "Undo", onPress: () => restoreSaved(before) } });
                  }}
                >
                  Remove
                </Button>
              ) : null}
            </View>
          </View>
        );
      }}
    />
  );
}
