import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { Chip, Heading } from "@/components/wardrobe/parts";
import { submitFeedback } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { useAccount } from "@/lib/store";
import { space } from "@/lib/theme";

const SCORES = Array.from({ length: 11 }, (_, score) => score);

export default function FeedbackScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const account = useAccount();
  const [hopedFor, setHopedFor] = useState("");
  const [annoyance, setAnnoyance] = useState("");
  const [recommendation, setRecommendation] = useState<number | null>(null);
  const [quoteWithFirstName, setQuote] = useState(false);
  const [foundingTester, setFounding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  if (!account.userId) {
    return (
      <View className="flex-1 justify-center gap-inset bg-background px-margin" style={{ paddingBottom: insets.bottom }}>
        <Heading size={28}>Tell us one thing</Heading>
        <Text className="text-[17px] leading-[24px] text-foreground">Sign in first, so your feedback sits with the rest of your account.</Text>
        <Button onPress={() => router.push("/sign-in")}>Sign in</Button>
      </View>
    );
  }

  const send = async () => {
    if (!hopedFor.trim() || !annoyance.trim() || recommendation === null) return setProblem("Answer all three questions before sending.");
    setBusy(true);
    setProblem("");
    try {
      await submitFeedback({ hopedFor, annoyance, recommendation, quoteWithFirstName, foundingTester, screen: "feedback" });
      toast.show({ message: "Feedback sent. Thank you" });
      router.back();
    } catch {
      setProblem("Your feedback could not be sent. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}
      >
        <View className="gap-inline">
          <Text className="text-[17px] leading-[22px] text-foreground">What did you hope Wardrobe Whisper would do for you?</Text>
          <Input value={hopedFor} onChangeText={setHopedFor} multiline className="min-h-[88px]" textAlignVertical="top" accessibilityLabel="What did you hope Wardrobe Whisper would do for you?" />
        </View>
        <View className="gap-inline">
          <Text className="text-[17px] leading-[22px] text-foreground">What annoyed you or stopped you? One thing is plenty.</Text>
          <Input value={annoyance} onChangeText={setAnnoyance} multiline className="min-h-[88px]" textAlignVertical="top" accessibilityLabel="What annoyed you or stopped you? One thing is plenty." />
        </View>
        <View className="gap-inline">
          <Text className="text-[17px] leading-[22px] text-foreground">How likely are you to recommend it to a friend?</Text>
          <Text className="text-[13px] text-muted-foreground">0 is not at all, 10 is very likely.</Text>
          <View className="flex-row flex-wrap gap-x-stack">
            {SCORES.map((score) => (
              <Chip key={score} label={String(score)} selected={recommendation === score} onPress={() => setRecommendation(score)} />
            ))}
          </View>
        </View>
        <View className="gap-stack">
          <Toggle label="You can quote me, with my first name" value={quoteWithFirstName} onChange={setQuote} />
          <Toggle label="Name me on the Founding testers page" value={foundingTester} onChange={setFounding} />
        </View>
        {problem ? (
          <Text accessibilityRole="alert" className="text-[15px] leading-[20px] text-destructive">
            {problem}
          </Text>
        ) : null}
        <Button className="min-h-[52px]" disabled={busy} onPress={send}>
          {busy ? "Sending" : "Send feedback"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
