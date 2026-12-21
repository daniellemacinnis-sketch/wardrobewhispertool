import Constants from "expo-constants";
import { router } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl, Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ChoiceRow, Heading, LinkRow } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { deleteMyAccount, signOutOfAccount } from "@/lib/account";
import { devicePieces, eraseStore, importDevicePieces, retryAccount, setEmailConsent, useAccount, usePreferences, useWardrobe } from "@/lib/store";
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
  const account = useAccount();
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const waiting = account.userId ? devicePieces().length : 0;

  const signOut = async () => {
    setBusy(true);
    try {
      await signOutOfAccount();
      toast.show({ message: "Signed out" });
    } finally {
      setBusy(false);
    }
  };
  const removeAccount = async () => {
    setBusy(true);
    try {
      await deleteMyAccount();
      setDeleting(false);
      toast.show({ message: "Your account was deleted" });
    } catch {
      toast.show({ message: "Your account could not be deleted. Try again" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.group }]}
    >
      <View className="gap-item px-margin">
        <Heading size={22}>Account</Heading>
        {account.userId ? (
          <>
            <View className="gap-inline rounded-card bg-card p-inset">
              <Text className="text-[17px] text-foreground">{account.email || "Signed in"}</Text>
              <Text className="text-[15px] leading-[20px] text-muted-foreground">
                {account.problem ??
                  (account.status === "loading" ? "Loading your wardrobe" : account.saving ? "Saving to your account" : "Saved to your account. The website shows the same wardrobe.")}
              </Text>
              {account.problem ? (
                <Button variant="tinted" onPress={retryAccount}>
                  Try again
                </Button>
              ) : null}
            </View>
            {account.status === "ready" ? <Toggle label="Send me Wardrobe Whisper tips and new features" value={account.emailConsent} onChange={(value) => void setEmailConsent(value)} /> : null}
            {waiting && account.status === "ready" ? (
              <Button
                variant="tinted"
                onPress={() => {
                  const count = importDevicePieces();
                  toast.show({ message: `${count} ${count === 1 ? "piece" : "pieces"} added to your account` });
                }}
              >
                {`Add ${waiting} ${waiting === 1 ? "piece" : "pieces"} from this phone`}
              </Button>
            ) : null}
            <Button variant="tinted" disabled={busy} onPress={signOut}>
              Sign out
            </Button>
            {deleting ? (
              <View className="gap-item rounded-card bg-card p-inset">
                <Text className="text-[17px] leading-[22px] text-foreground">This deletes your account, your wardrobe, your photos and your share links from this app and the website. It cannot be undone.</Text>
                <View className="flex-row gap-stack">
                  <Button variant="tinted" className="flex-1" onPress={() => setDeleting(false)}>
                    Cancel
                  </Button>
                  <Button className="flex-1 bg-destructive active:bg-destructive/90" disabled={busy} onPress={removeAccount}>
                    {busy ? "Deleting" : "Delete"}
                  </Button>
                </View>
              </View>
            ) : (
              <Button variant="ghost" onPress={() => setDeleting(true)}>
                Delete my account and photos
              </Button>
            )}
          </>
        ) : (
          <View className="gap-item rounded-card bg-card p-inset">
            <Text className="text-[17px] leading-[22px] text-foreground">Sign in to see the same wardrobe, looks and colour palette here and on the website.</Text>
            <Button onPress={() => router.push("/sign-in")}>Sign in or create an account</Button>
          </View>
        )}
      </View>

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

      {account.userId ? null : (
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
      )}

      <View className="mx-margin overflow-hidden rounded-card bg-card">
        <LinkRow icon="bubble.left" android="chat_bubble" title="Give feedback" onPress={() => router.push("/feedback")} />
        <LinkRow icon="questionmark.circle" android="help" title="Support" onPress={() => router.push("/support")} />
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
