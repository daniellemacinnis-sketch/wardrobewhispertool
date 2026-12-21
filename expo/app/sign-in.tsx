import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SvgXml } from "react-native-svg";

import { SegmentedControl, Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useToast } from "@/components/ui/Toast";
import { Heading } from "@/components/wardrobe/parts";
import { NativeSignInError, lovable } from "@/integrations/lovable";
import { createAccount, sendPasswordReset, signInWithEmail } from "@/lib/account";
import { readable } from "@/lib/layout";
import { useAccount } from "@/lib/store";
import { space } from "@/lib/theme";

const GOOGLE_G = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>`;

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
    if (router.canGoBack()) router.back();
    else router.replace("/");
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

  const google = async () => {
    setProblem("");
    const result = await lovable.auth.signInWithOAuth("google");
    if (!result.error) return;
    if (result.error instanceof NativeSignInError && result.error.code === "cancelled") return;
    setProblem("Google sign-in did not finish. Try again.");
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
          <Pressable
            accessibilityRole="button"
            onPress={google}
            className="min-h-[52px] flex-row items-center justify-center gap-[10px] rounded-control border border-[#747775] bg-white px-4 active:opacity-80 dark:border-[#8E918F] dark:bg-[#131314]"
          >
            <View accessible={false}>
              <SvgXml xml={GOOGLE_G} width={18} height={18} />
            </View>
            <Text className="text-[16px] font-medium text-[#1F1F1F] dark:text-[#E3E3E3]">Continue with Google</Text>
          </Pressable>
          {mode === "in" ? (
            <Button variant="ghost" onPress={forgot}>
              Forgot password
            </Button>
          ) : null}
        </View>

        <Text className="text-[13px] leading-[18px] text-muted-foreground">
          Joined on the website with a Lovable account? Enter that email and tap Forgot password to set a password for this app.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
