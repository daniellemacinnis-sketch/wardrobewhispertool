import { createFileRoute } from "@tanstack/react-router";

import { Account, SaveAccountInput, Saved } from "@/lib/api-schemas/account";
import { apiDelete, apiError, apiGet, apiHandlers, apiPatch } from "@/lib/api-route";
import type { Json } from "@/integrations/supabase/types";
import { deleteAccountData } from "@/lib/wardrobe/account.server";
import { syncBrevoForUser } from "@/lib/wardrobe/brevo.server";
import { PALETTE_VALUE_KEY, PREFS_KEY, mergePhoneValues, photoPaths, withPhotoLinks } from "@/lib/wardrobe/phone-account";

type Values = Record<string, unknown>;
const asValues = (value: unknown): Values => (value && typeof value === "object" && !Array.isArray(value) ? (value as Values) : {});

export const Route = createFileRoute("/api/public/account")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAccount",
        summary: "The signed-in person's wardrobe, settings and colour palette, shared with the website.",
        output: Account,
        handler: async ({ supabase, userId }) => {
          const [wardrobe, profile] = await Promise.all([
            supabase.from("wardrobes").select("contents").eq("user_id", userId).maybeSingle(),
            supabase.from("profiles").select("display_name, preferences, colour_palette, email_consent").eq("id", userId).single(),
          ]);
          if (wardrobe.error) throw wardrobe.error;
          if (profile.error) throw profile.error;
          let contents = asValues(wardrobe.data?.contents);
          const paths = photoPaths(contents, userId);
          if (paths.length) {
            const { data, error } = await supabase.storage.from("wardrobe-private").createSignedUrls(paths, 3600);
            if (error) throw error;
            const links = new Map<string, string>();
            for (const entry of data) if (entry.path && entry.signedUrl) links.set(entry.path, entry.signedUrl);
            contents = withPhotoLinks(contents, links);
          }
          return {
            displayName: profile.data.display_name,
            emailConsent: profile.data.email_consent,
            values: { ...contents, [PREFS_KEY]: profile.data.preferences, [PALETTE_VALUE_KEY]: profile.data.colour_palette },
          };
        },
      }),
      apiPatch({
        name: "saveAccount",
        summary: "Saves the wardrobe values the phone changed, leaving the rest of the account as it is.",
        input: SaveAccountInput,
        output: Saved,
        handler: async ({ input, supabase, userId }) => {
          const patch = input.values ?? {};
          if (JSON.stringify(patch).length > 900_000) throw apiError(413, "Too much to save at once");
          if (Object.keys(patch).length) {
            const current = await supabase.from("wardrobes").select("contents").eq("user_id", userId).maybeSingle();
            if (current.error) throw current.error;
            const before = asValues(current.data?.contents);
            const after = mergePhoneValues(before, patch, userId);
            if (JSON.stringify(after) !== JSON.stringify(before) || !current.data) {
              const saved = await supabase
                .from("wardrobes")
                .upsert({ user_id: userId, contents: after as NonNullable<Json>, updated_at: new Date().toISOString() });
              if (saved.error) throw saved.error;
            }
          }
          const preferences = patch[PREFS_KEY];
          const palette = patch[PALETTE_VALUE_KEY];
          const profileChange = {
            ...(preferences && typeof preferences === "object" ? { preferences: preferences as NonNullable<Json> } : {}),
            ...(palette && typeof palette === "object" ? { colour_palette: palette as NonNullable<Json> } : {}),
            ...(input.displayName !== undefined ? { display_name: input.displayName } : {}),
          };
          if (Object.keys(profileChange).length) {
            const saved = await supabase.from("profiles").update(profileChange).eq("id", userId);
            if (saved.error) throw saved.error;
          }
          if (palette && typeof palette === "object") {
            // Counted once per account, the same way the website counts a finished quiz.
            const stamped = await supabase
              .from("profiles")
              .update({ colour_quiz_completed_at: new Date().toISOString() })
              .eq("id", userId)
              .is("colour_quiz_completed_at", null);
            if (stamped.error) console.error("Colour quiz completion was not recorded.", stamped.error.message);
          }
          if (input.emailConsent !== undefined) await syncBrevoForUser(userId, input.emailConsent);
          return { saved: true };
        },
      }),
      apiDelete({
        name: "deleteAccount",
        summary: "Deletes the signed-in person's account, wardrobe and private photos for good.",
        output: Saved,
        handler: async ({ userId }) => {
          await deleteAccountData(userId);
          return { saved: true };
        },
      }),
    ),
  },
});
