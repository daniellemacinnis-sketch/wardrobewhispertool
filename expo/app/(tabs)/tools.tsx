import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";

import { Heading, LinkRow, useTabPadding } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useAccount, useSavedPalette, useWardrobe } from "@/lib/store";
import { PALETTE_BYLINE } from "@/lib/wardrobe/colour-palette";

export default function ToolsScreen() {
  const padding = useTabPadding();
  const { palette } = useSavedPalette();
  const { items } = useWardrobe();
  const account = useAccount();
  const starters = items.filter((item) => item.starter).length;

  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[padding, readable]}>
      <View className="px-margin">
        <Heading>Tools</Heading>
      </View>
      <View className="mx-margin mt-inset overflow-hidden rounded-card bg-card">
        <LinkRow
          icon="paintpalette"
          title="Colour palette"
          detail={palette ? `Your palette is ${palette.name}` : "Find the colours that love you back."}
          onPress={() => router.push("/colour-palette")}
        />
        <LinkRow
          icon="tshirt"
          android="checkroom"
          title="Starter basics"
          detail={starters ? `${starters} added. Tick more that you own.` : "Tick the basics you own to fill your wardrobe."}
          onPress={() => router.push("/starter-basics")}
        />
        <LinkRow icon="chart.bar" title="Insights" detail="What you own, what you wear and what is missing." onPress={() => router.push("/insights")} />
        <LinkRow icon="square.and.arrow.up" android="share" title="Share a showcase" detail="A private link to pieces you choose." onPress={() => router.push("/showcase")} last />
      </View>
      <View className="mx-margin mt-group overflow-hidden rounded-card bg-card">
        {account.userId ? null : (
          <LinkRow icon="person.crop.circle" android="account_circle" title="Sign in" detail="Share one wardrobe with the website." onPress={() => router.push("/sign-in")} />
        )}
        <LinkRow icon="bubble.left" android="chat_bubble" title="Give feedback" detail="Tell us one thing." onPress={() => router.push("/feedback")} />
        <LinkRow icon="gearshape" title="Settings" onPress={() => router.push("/settings")} />
        <LinkRow icon="questionmark.circle" android="help" title="Support" onPress={() => router.push("/support")} />
        <LinkRow icon="lock" title="Privacy" onPress={() => router.push("/privacy")} last />
      </View>
      <Text className="mt-group px-margin text-center text-[13px] text-muted-foreground">{PALETTE_BYLINE}</Text>
    </ScrollView>
  );
}
