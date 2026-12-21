import { createFileRoute } from "@tanstack/react-router";

import { PhoneFeedbackInput, Saved } from "@/lib/api-schemas/account";
import { apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/feedback")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "submitFeedback",
        summary: "Saves feedback from the signed-in person beside the feedback given on the website.",
        input: PhoneFeedbackInput,
        output: Saved,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("feedback").insert({
            user_id: userId,
            hoped_for: input.hopedFor,
            annoyance: input.annoyance,
            recommendation: input.recommendation,
            quote_with_first_name: input.quoteWithFirstName,
            founding_tester: input.foundingTester,
            page_path: `/iphone-app/${input.screen}`,
            utm_source: "iphone-app",
          });
          if (error) throw error;
          return { saved: true };
        },
      }),
    ),
  },
});
