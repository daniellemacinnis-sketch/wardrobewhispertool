import { router } from "expo-router";
import { useState } from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Heading, LinkRow } from "@/components/wardrobe/parts";
import { CONTACT_EMAIL, OPERATOR_NAME } from "@/lib/contact";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

export default function SupportScreen() {
  const insets = useSafeAreaInsets();
  const [noMail, setNoMail] = useState(false);
  const email = async () => {
    try {
      await Linking.openURL(`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Wardrobe Whisper iPhone app")}`);
    } catch {
      setNoMail(true);
    }
  };
  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.group }]}
    >
      <View className="gap-stack px-margin">
        <Heading size={22}>Email us</Heading>
        <Text className="text-[17px] leading-[24px] text-foreground">Stuck, or something not working? Write to us and a real person will reply.</Text>
        <Text selectable className="text-[17px] text-foreground">
          {CONTACT_EMAIL}
        </Text>
        <Button onPress={email}>Email support</Button>
        {noMail ? <Text className="text-[15px] leading-[20px] text-muted-foreground">No mail app is set up on this phone. Send your email to the address above.</Text> : null}
      </View>

      <View className="mx-margin overflow-hidden rounded-card bg-card">
        <LinkRow icon="bubble.left" android="chat_bubble" title="Give feedback" detail="Ideas and annoyances are welcome too." onPress={() => router.push("/feedback")} />
        <LinkRow icon="lock" title="Privacy" onPress={() => router.push("/privacy")} last />
      </View>

      <Text className="px-margin text-center text-[13px] text-muted-foreground">Wardrobe Whisper is run by {OPERATOR_NAME}.</Text>
    </ScrollView>
  );
}
