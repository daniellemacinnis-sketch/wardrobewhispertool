import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Heading, StarterArt } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useWardrobe } from "@/lib/store";
import { space, useThemeColors } from "@/lib/theme";
import {
  STARTER_CUTS,
  STARTER_GROUPS,
  coloursFor,
  makeStarterItems,
  otherColoursFor,
  ownedStarterKeys,
  selectionCount,
  starterKey,
  toggleColour,
  type StarterColour,
  type StarterCut,
  type StarterSelection,
} from "@/lib/wardrobe/starter";

export default function StarterBasicsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { items, addItems } = useWardrobe();
  const [selection, setSelection] = useState<StarterSelection>({});
  const owned = useMemo(() => ownedStarterKeys(items), [items]);
  const count = selectionCount(selection);

  const add = () => {
    const made = makeStarterItems(selection, items, Date.now());
    addItems(made);
    toast.show({ message: `${made.length} ${made.length === 1 ? "piece" : "pieces"} added to your wardrobe` });
    router.back();
  };

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + 52 + space.group * 2 }]}
      >
        <Text className="text-[17px] leading-[22px] text-muted-foreground">Tick the colours you own. Each one becomes a piece you can dress with straight away, and you can swap in your own photo later.</Text>
        {STARTER_GROUPS.map((group) => (
          <View key={group} className="mt-group">
            <Heading size={22}>{group}</Heading>
            {STARTER_CUTS.filter((cut) => cut.group === group).map((cut) => (
              <CutRow key={cut.id} cut={cut} chosen={selection[cut.id] ?? []} owned={owned} onToggle={(colour) => setSelection((current) => toggleColour(current, cut.id, colour))} />
            ))}
          </View>
        ))}
      </ScrollView>
      <View className="absolute inset-x-0 bottom-0 bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + space.item }}>
        <Button className="min-h-[52px]" disabled={!count} onPress={add}>
          {count ? `Add ${count} ${count === 1 ? "piece" : "pieces"}` : "Tick a colour to add it"}
        </Button>
      </View>
    </View>
  );
}

function CutRow({ cut, chosen, owned, onToggle }: { cut: StarterCut; chosen: StarterColour[]; owned: Set<string>; onToggle: (colour: StarterColour) => void }) {
  const c = useThemeColors();
  const colours = [...coloursFor(cut), ...otherColoursFor(cut)];
  const preview = chosen[chosen.length - 1]?.hex ?? c.muted;
  return (
    <View className="mt-item flex-row gap-item">
      <View className="h-[80px] w-[64px] rounded-control border-hairline border-foreground/10 bg-card p-inline">
        <StarterArt cut={cut.id} fill={preview} />
      </View>
      <View className="flex-1">
        <Text className="text-[17px] text-foreground">{cut.label}</Text>
        <View className="flex-row flex-wrap">
          {colours.map((colour) => {
            const has = owned.has(starterKey(cut.id, colour.name));
            const selected = chosen.some((entry) => entry.name === colour.name);
            return (
              <Pressable
                key={colour.name}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected || has, disabled: has }}
                accessibilityLabel={`${colour.name}${has ? ", already in your wardrobe" : ""}`}
                disabled={has}
                onPress={() => onToggle(colour)}
                className="min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60"
              >
                <View
                  className="h-[30px] w-[30px] items-center justify-center rounded-full"
                  style={{ borderWidth: selected ? 3 : 1, borderColor: selected ? c.primary : c.border, opacity: has ? 0.35 : 1 }}
                >
                  <View className="h-[20px] w-[20px] rounded-full" style={{ backgroundColor: colour.hex }} />
                </View>
              </Pressable>
            );
          })}
        </View>
        {chosen.length ? <Text className="text-[13px] text-muted-foreground">{chosen.map((entry) => entry.name).join(", ")}</Text> : null}
      </View>
    </View>
  );
}
