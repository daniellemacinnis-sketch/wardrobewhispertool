import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ChoiceRow, Heading, LinkRow } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { eraseStore, usePreferences, useWardrobe } from "@/lib/store";
import { serif, space } from "@/lib/theme";
import { PALETTE_BYLINE } from "@/lib/wardrobe/colour-palette";
import type { Preferences, Weather } from "@/lib/wardrobe/types";

const WEATHERS: Weather[] = ["Cold", "Mild", "Warm", "Rainy"];

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { prefs, update } = usePreferences();
  const { items, hasSample, clearSample, restoreItems } = useWardrobe();
  const [confirming, setConfirming] = useState(false);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.group }]}
    >
      <View className="gap-item px-margin">
        <Heading size={22}>Comfort comes first</Heading>
        <SegmentedControl<Preferences["comfortPriority"]>
          options={[
            { label: "A little", value: "low" },
            { label: "Balanced", value: "medium" },
            { label: "Always", value: "high" },
          ]}
          value={prefs.comfortPriority}
          onChange={(comfortPriority) => update({ comfortPriority })}
        />
      </View>

      <View className="gap-stack">
        <View className="px-margin">
          <Heading size={22}>Usual weather</Heading>
        </View>
        <ChoiceRow label="Used when a look is suggested for you" options={WEATHERS} value={prefs.defaultWeather} onChange={(defaultWeather) => update({ defaultWeather })} />
      </View>

      <View className="gap-item px-margin">
        <Heading size={22}>On this phone</Heading>
        {hasSample ? (
          <Button
            variant="tinted"
            onPress={() => {
              const before = items;
              clearSample();
              toast.show({ message: "Sample clothes cleared", action: { label: "Undo", onPress: () => restoreItems(before) } });
            }}
          >
            Clear sample clothes
          </Button>
        ) : null}
        {confirming ? (
          <View className="gap-item rounded-card bg-card p-inset">
            <Text className="text-[17px] leading-[22px] text-foreground">This removes your pieces, looks, capsules and palette from this phone and brings back the sample clothes. It cannot be undone.</Text>
            <View className="flex-row gap-stack">
              <Button variant="tinted" className="flex-1" onPress={() => setConfirming(false)}>
                Cancel
              </Button>
              <Button
                className="flex-1 bg-destructive active:bg-destructive/90"
                onPress={async () => {
                  await eraseStore();
                  setConfirming(false);
                  toast.show({ message: "Everything on this phone was erased" });
                }}
              >
                Erase
              </Button>
            </View>
          </View>
        ) : (
          <Button variant="ghost" onPress={() => setConfirming(true)}>
            Erase everything on this phone
          </Button>
        )}
      </View>

      <View className="mx-margin overflow-hidden rounded-card bg-card">
        <LinkRow icon="lock" title="Privacy" onPress={() => router.push("/privacy")} last />
      </View>

      <View className="items-center gap-inline px-margin">
        <Text className="text-[22px] text-foreground" style={{ fontFamily: serif.semibold, letterSpacing: -0.3 }}>
          Wardrobe Whisper
        </Text>
        <Text className="text-center text-[13px] text-muted-foreground">
          {PALETTE_BYLINE.replace("Wardrobe Whisper ", "")}. Version {Constants.expoConfig?.version ?? "1.0.0"}
        </Text>
      </View>
    </ScrollView>
  );
}
