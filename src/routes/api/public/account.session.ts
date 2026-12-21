import { createFileRoute } from "@tanstack/react-router";

import { Saved } from "@/lib/api-schemas/account";
import { apiHandlers, apiPost } from "@/lib/api-route";
import { syncBrevoForUser } from "@/lib/wardrobe/brevo.server";

export const Route = createFileRoute("/api/public/account/session")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "startSession",
        summary: "Records a day of use and brings the email tips list in line with the person's choice.",
        output: Saved,
        handler: async ({ supabase, userId }) => {
          const now = new Date();
          const { error } = await supabase
            .from("account_activity")
            .upsert(
              { user_id: userId, activity_date: now.toISOString().slice(0, 10), last_seen_at: now.toISOString() },
              { onConflict: "user_id,activity_date" },
            );
          if (error) throw error;
          try {
            await syncBrevoForUser(userId);
          } catch (problem) {
            // Email list problems never block access to the wardrobe.
            console.error("Email list sync failed", problem);
          }
          return { saved: true };
        },
      }),
    ),
  },
});
