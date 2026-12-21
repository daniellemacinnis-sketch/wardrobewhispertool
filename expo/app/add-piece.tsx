import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { Chip, GarmentPicture } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { cameraAvailable, photosAvailable, pickPhoto } from "@/lib/photos";
import { newId, useWardrobe } from "@/lib/store";
import { space } from "@/lib/theme";
import { CATEGORIES, CATEGORY_LABELS } from "@/lib/wardrobe/catalogue";
import { OTHER_COLOURS, STANDARD_COLOURS, type StarterColour } from "@/lib/wardrobe/starter";
import type { Category, WardrobeItem } from "@/lib/wardrobe/types";

const COLOURS: StarterColour[] = [...STANDARD_COLOURS, ...OTHER_COLOURS.filter((colour) => !STANDARD_COLOURS.some((standard) => standard.name === colour.name))];
const SINGULAR: Record<Category, string> = { top: "top", tunic: "tunic", bottom: "bottoms", dress: "dress", layer: "layer", accessory: "accessory", footwear: "shoes" };

export default function AddPieceScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { addItems } = useWardrobe();
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("top");
  const [colour, setColour] = useState<StarterColour>(COLOURS[0]!);

  const draft: WardrobeItem = {
    id: "draft",
    name: name.trim() || `${colour.name} ${SINGULAR[category]}`,
    category,
    color: colour.name.toLowerCase(),
    colorHex: colour.hex,
    pattern: "solid",
    season: "all",
    warmth: "medium",
    formality: "smart-casual",
    imageUrl: photo ?? undefined,
    createdAt: 0,
  };

  const choose = async (source: "library" | "camera") => {
    const picked = await pickPhoto(source);
    if (picked) setPhoto(picked);
  };

  const save = () => {
    addItems([{ ...draft, id: newId("p"), createdAt: Date.now() }]);
    toast.show({ message: `${draft.name} added` });
    router.back();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}
      >
        <Text className="text-[15px] leading-[20px] text-muted-foreground">No fancy photos needed. Lay the piece flat on your bed and snap it.</Text>
        <View className="flex-row items-center gap-inset">
          <View className="w-[40%]">
            <GarmentPicture item={draft} />
          </View>
          <View className="flex-1 gap-stack">
            {photosAvailable ? (
              <>
                <Button variant="tinted" onPress={() => choose("library")}>
                  {photo ? "Choose another" : "Choose a photo"}
                </Button>
                {cameraAvailable ? (
                  <Button variant="tinted" onPress={() => choose("camera")}>
                    Take a photo
                  </Button>
                ) : null}
              </>
            ) : (
              <Text className="text-[15px] text-muted-foreground">Update the app to add photos. You can still save this piece without one.</Text>
            )}
          </View>
        </View>
        <View className="gap-inline">
          <Text className="text-[13px] text-muted-foreground">Name</Text>
          <Input value={name} onChangeText={setName} placeholder={draft.name} returnKeyType="done" autoCapitalize="sentences" />
        </View>
        <View className="gap-inline">
          <Text className="text-[13px] text-muted-foreground">Category</Text>
          <View className="flex-row flex-wrap gap-x-stack">
            {CATEGORIES.map((option) => (
              <Chip key={option} label={CATEGORY_LABELS[option]} selected={option === category} onPress={() => setCategory(option)} />
            ))}
          </View>
        </View>
        <View className="gap-inline">
          <Text className="text-[13px] text-muted-foreground">Main colour</Text>
          <View className="flex-row flex-wrap gap-x-stack">
            {COLOURS.map((option) => (
              <Chip key={option.name} label={option.name} swatch={option.hex} selected={option.name === colour.name} onPress={() => setColour(option)} />
            ))}
          </View>
        </View>
        <Button className="min-h-[52px]" onPress={save}>
          Add to wardrobe
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
