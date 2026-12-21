import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SegmentedControl, Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { Heading } from "@/components/wardrobe/parts";
import { createAccount, sendPasswordReset, signInWithEmail } from "@/lib/account";
import { readable } from "@/lib/layout";
import { useAccount } from "@/lib/store";
import { space } from "@/lib/theme";

type Mode = "in" | "new";

/** Says what went wrong in plain words, without passing on technical messages. */
function plainProblem(error: unknown, mode: Mode) {
  const text = error instanceof Error ? error.message.toLowerCase() : "";
  if (text.includes("invalid login")) return "That email and password do not match an account.";
  if (text.includes("not confirmed")) return "Confirm your email first, using the link we sent you.";
  if (text.includes("already registered")) return "That email already has an account. Sign in instead.";
  if (text.includes("password")) return "Choose a longer password, at least 8 characters.";
  if (text.includes("network") || text.includes("fetch")) return "No connection. Check your internet and try again.";
  return mode === "new" ? "Your account could not be created. Try again." : "You could not be signed in. Try again.";
}

export default function SignInScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const account = useAccount();
  const [mode, setMode] = useState<Mode>("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailTips, setEmailTips] = useState(false);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const [confirmSent, setConfirmSent] = useState(false);

  // The screen closes itself as soon as someone is signed in, whichever way they did it.
  useEffect(() => {
    if (!account.userId) return;
    leave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [account.userId]);

  const submit = async () => {
    if (!email.trim() || !password) return setProblem("Enter your email and password.");
    if (mode === "new" && !name.trim()) return setProblem("Enter your first name.");
    setBusy(true);
    setProblem("");
    try {
      if (mode === "in") await signInWithEmail(email, password);
      else if (await createAccount({ name, email, password, emailTips })) setConfirmSent(true);
    } catch (error) {
      setProblem(plainProblem(error, mode));
    } finally {
      setBusy(false);
    }
  };

  const leave = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  const forgot = async () => {
    if (!email.trim()) return setProblem("Enter your email first, then tap Forgot password.");
    setProblem("");
    try {
      await sendPasswordReset(email);
      toast.show({ message: "Password reset email sent" });
    } catch {
      setProblem("The reset email could not be sent. Try again.");
    }
  };

  if (confirmSent) {
    return (
      <View className="flex-1 justify-center gap-inset bg-background px-margin" style={{ paddingBottom: insets.bottom }}>
        <Heading size={28}>Check your email</Heading>
        <Text className="text-[17px] leading-[24px] text-foreground">We sent a link to {email.trim()}. Open it to confirm your account, then come back here and sign in.</Text>
        <Button
          onPress={() => {
            setConfirmSent(false);
            setMode("in");
          }}
        >
          Sign in
        </Button>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        className="flex-1 bg-background"
        keyboardShouldPersistTaps="handled"
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[readable, { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset }]}
      >
        <View className="gap-inline">
          <Heading size={28}>Your wardrobe, everywhere</Heading>
          <Text className="text-[17px] leading-[24px] text-muted-foreground">Use the same account as the Wardrobe Whisper website. Your clothes, looks and colour palette follow you.</Text>
        </View>

        <SegmentedControl<Mode>
          options={[
            { label: "Sign in", value: "in" },
            { label: "Create account", value: "new" },
          ]}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setProblem("");
          }}
        />

        <View className="gap-stack">
          {mode === "new" ? <Input value={name} onChangeText={setName} placeholder="First name" accessibilityLabel="First name" autoCapitalize="words" textContentType="givenName" returnKeyType="next" /> : null}
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            accessibilityLabel="Email"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
          />
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder="Password"
            accessibilityLabel="Password"
            secureTextEntry
            textContentType={mode === "new" ? "newPassword" : "password"}
            returnKeyType="done"
            onSubmitEditing={submit}
          />
          {mode === "new" ? <Toggle label="Send me Wardrobe Whisper tips and new features" value={emailTips} onChange={setEmailTips} /> : null}
        </View>

        {problem ? (
          <Text accessibilityRole="alert" className="text-[15px] leading-[20px] text-destructive">
            {problem}
          </Text>
        ) : null}

        <View className="gap-stack">
          <Button className="min-h-[52px]" disabled={busy} onPress={submit}>
            {busy ? "One moment" : mode === "in" ? "Sign in" : "Create account"}
          </Button>
          {mode === "in" ? (
            <Button variant="ghost" onPress={forgot}>
              Forgot password
            </Button>
          ) : null}
        </View>

        <Button variant="tinted" onPress={leave}>
          Continue without an account
        </Button>

        <Text className="text-[13px] leading-[18px] text-muted-foreground">
          Without an account, your wardrobe stays on this phone. Joined on the website another way? Enter that email and tap Forgot password to set a password for this app.
        </Text>
        <Button variant="ghost" onPress={() => router.push("/privacy")}>
          Privacy
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
