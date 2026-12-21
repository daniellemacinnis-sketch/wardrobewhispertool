import { createFileRoute } from "@tanstack/react-router";

import { RemoveShowcaseInput, Saved } from "@/lib/api-schemas/account";
import { apiDelete, apiHandlers } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/showcases/$id")({
  server: {
    handlers: apiHandlers(
      apiDelete({
        name: "removeShowcase",
        summary: "Stops sharing one of the signed-in person's showcases, so its link no longer opens.",
        input: RemoveShowcaseInput,
        output: Saved,
        handler: async ({ input, supabase, userId }) => {
          const { error } = await supabase.from("wardrobe_shares").delete().eq("id", input.id).eq("user_id", userId);
          if (error) throw error;
          return { saved: true };
        },
      }),
    ),
  },
});
