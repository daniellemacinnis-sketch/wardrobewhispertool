import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { GarmentPicture } from "@/components/wardrobe/parts";
import { READABLE_WIDTH } from "@/lib/layout";
import { useCapsules, useWardrobe } from "@/lib/store";
import { space } from "@/lib/theme";

export default function NewCapsuleScreen() {
  const insets = useSafeAreaInsets();
  const { items } = useWardrobe();
  const { createCapsule } = useCapsules();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]));

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <FlatList
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={3}
          columnWrapperStyle={{ gap: space.stack, paddingHorizontal: space.margin }}
          contentContainerStyle={{ paddingTop: space.stack, paddingBottom: insets.bottom + 52 + space.group * 2, gap: space.item, width: "100%", maxWidth: READABLE_WIDTH, alignSelf: "center" }}
          ListHeaderComponent={
            <View className="gap-item px-margin pb-stack">
              <Input value={name} onChangeText={setName} placeholder="Name, for example Work week" returnKeyType="done" />
              <Input value={description} onChangeText={setDescription} placeholder="A note about it (optional)" returnKeyType="done" />
              <Text className="text-[15px] text-muted-foreground">Tap the pieces that belong in this capsule.</Text>
            </View>
          }
          renderItem={({ item }) => {
            const selected = picked.includes(item.id);
            return (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={item.name}
                onPress={() => toggle(item.id)}
                style={{ flex: 1, maxWidth: "32%" }}
                className="active:opacity-80"
              >
                <View className={`rounded-control border-2 ${selected ? "border-primary" : "border-transparent"}`} style={{ opacity: selected || !picked.length ? 1 : 0.6 }}>
                  <GarmentPicture item={item} />
                </View>
                <Text numberOfLines={1} className={`mt-inline text-[13px] ${selected ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
                  {item.name}
                </Text>
              </Pressable>
            );
          }}
        />
        <View className="absolute inset-x-0 bottom-0 bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + space.item }}>
          <Button
            className="min-h-[52px]"
            disabled={!picked.length}
            onPress={() => {
              const capsule = createCapsule({ name, description, itemIds: picked });
              router.replace({ pathname: "/capsule/[id]", params: { id: capsule.id } });
            }}
          >
            {picked.length ? `Save capsule with ${picked.length} ${picked.length === 1 ? "piece" : "pieces"}` : "Tap pieces to add them"}
          </Button>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}
