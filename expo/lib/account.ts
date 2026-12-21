import { AppState } from "react-native";

import { supabase } from "@/integrations/supabase/client";

import { deleteAccount as deleteAccountOnServer, getAppLinks } from "./api.gen";
import { flushAccount, refreshAccount, setAccountUser } from "./store";

/** Follows sign-in and sign-out, and looks for website changes each time the app comes back to the front. */
export function startAccountSync() {
  let live = true;
  let stop = () => {};
  try {
    void supabase.auth.getSession().then(({ data }) => {
      if (live) setAccountUser(data.session?.user.id ?? null, data.session?.user.email ?? "");
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred, because the sign-in library must finish its own work before anything else calls it.
      setTimeout(() => {
        if (live) setAccountUser(session?.user.id ?? null, session?.user.email ?? "");
      }, 0);
    });
    stop = () => data.subscription.unsubscribe();
  } catch {
    // A preview without a backend stays signed out.
  }
  const appState = AppState.addEventListener("change", (next) => {
    if (next === "active") void refreshAccount();
    // Leaving the app saves straight away, so a change made a moment ago is not lost.
    else void flushAccount();
  });
  return () => {
    live = false;
    stop();
    appState.remove();
  };
}

export async function signInWithEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error) throw error;
}

/** Creates an account. Returns true when the person must confirm their email before signing in. */
export async function createAccount(input: { name: string; email: string; password: string; emailTips: boolean }) {
  const { data, error } = await supabase.auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      // The same sign-up answers the website records, so the sign-up report counts phone sign-ups too.
      data: { display_name: input.name.trim(), how_heard: "", utm_source: "iphone-app", utm_medium: "", utm_campaign: "", email_consent: input.emailTips },
    },
  });
  if (error) throw error;
  return !data.session;
}

export async function sendPasswordReset(email: string) {
  const links = await getAppLinks();
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: links.resetPasswordUrl });
  if (error) throw error;
}

export async function signOutOfAccount() {
  await flushAccount();
  await supabase.auth.signOut();
  setAccountUser(null);
}

export async function deleteMyAccount() {
  await deleteAccountOnServer();
  await supabase.auth.signOut({ scope: "local" }).catch(() => {});
  setAccountUser(null);
}
