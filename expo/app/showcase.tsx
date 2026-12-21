import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useCallback, useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, Share, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { GarmentPicture, Heading } from "@/components/wardrobe/parts";
import { ApiError, listMyShowcases, publishShowcase, removeShowcase, type ListMyShowcasesOutput } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { flushAccount, useAccount, useWardrobe } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import { isSampleItem } from "@/lib/wardrobe/seed";

type Showcase = ListMyShowcasesOutput["showcases"][number];
const MOST = 30;

async function shareLink(showcase: Showcase) {
  try {
    await Share.share(Platform.OS === "ios" ? { url: showcase.url } : { message: `${showcase.title}: ${showcase.url}` });
  } catch {
    // The link stays on screen to copy when the share sheet is not available.
  }
}

export default function ShowcaseScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const c = useThemeColors();
  const account = useAccount();
  const { items } = useWardrobe();
  const own = items.filter((item) => !isSampleItem(item.id));
  const [title, setTitle] = useState("My wardrobe");
  const [chosen, setChosen] = useState<string[]>([]);
  const [links, setLinks] = useState<Showcase[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  const load = useCallback(async () => {
    setFailed(false);
    try {
      setLinks((await listMyShowcases()).showcases);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    if (account.status === "ready") void load();
  }, [account.status, load]);

  if (!account.userId) {
    return (
      <View className="flex-1 justify-center gap-inset bg-background px-margin" style={{ paddingBottom: insets.bottom }}>
        <Heading size={28}>Share a showcase</Heading>
        <Text className="text-[17px] leading-[24px] text-foreground">Sign in to make a private link to pieces you choose. Only people you send it to can open it.</Text>
        <Button onPress={() => router.push("/sign-in")}>Sign in</Button>
      </View>
    );
  }

  const toggle = (id: string) => setChosen((list) => (list.includes(id) ? list.filter((entry) => entry !== id) : list.length < MOST ? [...list, id] : list));

  const publish = async () => {
    if (!title.trim()) return setProblem("Give your showcase a name.");
    if (!chosen.length) return setProblem("Choose at least one piece.");
    setBusy(true);
    setProblem("");
    try {
      // The link is made from the saved wardrobe, so anything just added is saved first.
      await flushAccount();
      const made = await publishShowcase({ title, itemIds: chosen });
      setLinks((list) => [made, ...(list ?? [])]);
      setChosen([]);
      toast.show({ message: "Share link ready" });
      void shareLink(made);
    } catch (error) {
      setProblem(
        error instanceof ApiError && error.status === 400
          ? "Some of those pieces are not saved to your account yet, or a photo is too large to share. Try again in a moment."
          : "Your share link could not be made. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const stop = async (showcase: Showcase) => {
    const before = links;
    setLinks((list) => (list ?? []).filter((entry) => entry.id !== showcase.id));
    try {
      await removeShowcase({ id: showcase.id });
      toast.show({ message: "Link no longer shared" });
    } catch {
      setLinks(before);
      toast.show({ message: "That link could not be removed. Try again" });
    }
  };

  const header = (
    <View className="gap-inset pb-item">
      <Text className="text-[17px] leading-[24px] text-muted-foreground">
        Make a private link to pieces you choose. Only people you send it to can open it, and it is not listed anywhere. Notes and original photos are never included.
      </Text>

      {failed ? (
        <View className="gap-stack rounded-card bg-card p-inset">
          <Text className="text-[17px] text-foreground">Your share links could not be loaded.</Text>
          <Button variant="tinted" onPress={load}>
            Try again
          </Button>
        </View>
      ) : links === null ? (
        <View className="gap-stack rounded-card bg-card p-inset">
          <View className="h-[14px] w-[60%] rounded-full bg-muted" />
          <View className="h-[14px] w-[85%] rounded-full bg-muted" />
        </View>
      ) : links.length ? (
        <View className="gap-stack">
          <Heading size={22}>Your share links</Heading>
          {links.map((showcase) => (
            <View key={showcase.id} className="gap-stack rounded-card bg-card p-inset">
              <Text className="text-[17px] font-semibold text-foreground">{showcase.title}</Text>
              <Text selectable className="text-[13px] leading-[18px] text-muted-foreground">
                {showcase.url}
              </Text>
              <View className="flex-row gap-stack">
                <Button variant="tinted" className="flex-1" accessibilityLabel={`Share ${showcase.title}`} onPress={() => void shareLink(showcase)}>
                  Share link
                </Button>
                <Button variant="ghost" className="flex-1" accessibilityLabel={`Stop sharing ${showcase.title}`} onPress={() => void stop(showcase)}>
                  Stop sharing
                </Button>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <View className="gap-inline">
        <Heading size={22}>New share link</Heading>
        <Text className="text-[13px] text-muted-foreground">Name</Text>
        <Input value={title} onChangeText={setTitle} maxLength={100} accessibilityLabel="Showcase name" returnKeyType="done" />
      </View>
      {own.length ? (
        <Text className="text-[15px] text-muted-foreground">
          Choose up to {MOST} pieces. {chosen.length} chosen.
        </Text>
      ) : null}
    </View>
  );

  const footer = own.length ? (
    <View className="gap-stack pt-inset">
      {problem ? (
        <Text accessibilityRole="alert" className="text-[15px] leading-[20px] text-destructive">
          {problem}
        </Text>
      ) : null}
      <Button className="min-h-[52px]" disabled={busy} onPress={publish}>
        {busy ? "Making your link" : "Make share link"}
      </Button>
    </View>
  ) : undefined;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        data={own}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group }]}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ListEmptyComponent={
          <View className="gap-stack rounded-card bg-card p-inset">
            <Text className="text-[17px] leading-[22px] text-foreground">Pieces you add to your wardrobe will appear here to share.</Text>
            <Button variant="tinted" onPress={() => router.push("/add-piece")}>
              Add a piece
            </Button>
          </View>
        }
        renderItem={({ item }) => {
          const selected = chosen.includes(item.id);
          return (
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: selected }}
              accessibilityLabel={item.name}
              onPress={() => toggle(item.id)}
              className="min-h-[64px] flex-row items-center gap-item border-b-hairline border-border py-stack active:opacity-70"
            >
              <View className="w-[48px]">
                <GarmentPicture item={item} />
              </View>
              <Text className="flex-1 text-[17px] text-foreground">{item.name}</Text>
              <SymbolView {...symbolProps(selected ? "checkmark.circle.fill" : "circle")} size={26} tintColor={selected ? c.primary : c.mutedForeground} />
            </Pressable>
          );
        }}
      />
    </KeyboardAvoidingView>
  );
}
