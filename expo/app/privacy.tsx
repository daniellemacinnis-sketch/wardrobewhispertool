import { useState } from "react";
import { Linking, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Heading } from "@/components/wardrobe/parts";
import { getAppLinks } from "@/lib/api.gen";
import { CONTACT_EMAIL, OPERATOR_NAME } from "@/lib/contact";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

const SECTIONS: [string, string][] = [
  ["Who runs Wardrobe Whisper", `Wardrobe Whisper is operated by ${OPERATOR_NAME}. For any privacy request, email ${CONTACT_EMAIL}.`],
  ["While you use the app without an account", "Your pieces, photos, saved looks, capsules, colour palette answers and settings are kept on this phone only."],
  [
    "When you sign in",
    "Your email, first name, wardrobe, photos, looks, colour palette answers and settings are saved to your Wardrobe Whisper account, the same one the website uses, so both show the same wardrobe. Photos are kept in a private folder only your account can open. Signing out removes the account's wardrobe from this phone.",
  ],
  [
    "Camera and photo library",
    "The app asks for your camera and photo library only when you choose to take or pick a photo to add a piece to your wardrobe. It uses that one photo for that piece and nothing else. It does not browse your library, take photos in the background or use your microphone. You can turn access off in your iPhone's Settings and still add pieces without a photo.",
  ],
  ["Signing in", "This app signs in with email and password, or you can use it without an account. Google and Lovable sign-in are available on the website only."],
  [
    "Sharing",
    "Nothing is shared unless you choose to. A showcase you publish from this app is a private share link with only the pieces you select. Only people you send the link to can open it, and it is not listed in a public gallery. You can stop sharing a link at any time.",
  ],
  ["Sample clothes", "The pieces marked Sample are examples. Their pictures are loaded from the Wardrobe Whisper website when you view them."],
  ["How long we keep your information", "Your account details, wardrobe and photos are kept while your account is open, and removed when your account is deleted."],
  [
    "Removing your data",
    "Signed in, Settings has Delete my account and photos, which deletes your account, wardrobe, photos, share links, colour palette answers and feedback from this app and the website. Without an account, Settings has Erase everything on this phone.",
  ],
];

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  const [problem, setProblem] = useState("");
  const openFull = async () => {
    setProblem("");
    try {
      const links = await getAppLinks();
      await Linking.openURL(links.privacyUrl);
    } catch {
      setProblem("The website could not be opened. Check your connection and try again.");
    }
  };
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
      <View className="gap-stack">
        <Button variant="tinted" onPress={openFull}>
          Read the full privacy page
        </Button>
        {problem ? (
          <Text accessibilityRole="alert" className="text-[15px] text-destructive">
            {problem}
          </Text>
        ) : null}
        <Text className="text-[13px] text-muted-foreground">Last updated 21 December 2026.</Text>
      </View>
    </ScrollView>
  );
}
