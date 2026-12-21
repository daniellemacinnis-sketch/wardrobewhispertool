import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Heading } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

const SECTIONS: [string, string][] = [
  ["What stays on this phone", "Your pieces, photos, saved looks, capsules, colour palette answers and settings are kept on this phone."],
  ["Photos and camera", "The app only sees the photos you choose or take to add a piece of clothing. It does not browse your photo library."],
  ["Sample clothes", "The pieces marked Sample are examples. Their pictures are loaded from the Wardrobe Whisper website when you view them."],
  ["Removing your data", "Settings has Erase everything on this phone, which removes all of it at once. Deleting the app does the same."],
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.group }]}
    >
      {SECTIONS.map(([title, body]) => (
        <View key={title} className="gap-stack">
          <Heading size={22}>{title}</Heading>
          <Text className="text-[17px] leading-[24px] text-foreground">{body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}
