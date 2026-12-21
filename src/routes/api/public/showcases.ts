import { createFileRoute } from "@tanstack/react-router";

import { PublishShowcaseInput, Showcase, Showcases } from "@/lib/api-schemas/account";
import { apiError, apiGet, apiHandlers, apiPost } from "@/lib/api-route";
import { SITE_URL } from "@/lib/site";
import { createShare } from "@/lib/wardrobe/showcase.server";

const linkFor = (id: string) => `${(process.env["LOVABLE_SITE_URL"] || SITE_URL).replace(/\/$/, "")}/showcase/${id}`;

export const Route = createFileRoute("/api/public/showcases")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listMyShowcases",
        summary: "The signed-in person's own showcases, each with its share link. Never anyone else's.",
        output: Showcases,
        handler: async ({ supabase, userId }) => {
          const { data, error } = await supabase
            .from("wardrobe_shares")
            .select("id, title, created_at")
            .eq("user_id", userId)
            .order("created_at", { ascending: false })
            .order("id")
            .limit(100);
          if (error) throw error;
          return { showcases: data.map((row) => ({ id: row.id, title: row.title, createdAt: new Date(row.created_at).toISOString(), url: linkFor(row.id) })) };
        },
      }),
      apiPost({
        name: "publishShowcase",
        summary: "Publishes chosen pieces as a private share link that is never listed in the public gallery.",
        input: PublishShowcaseInput,
        output: Showcase,
        handler: async ({ input, supabase, userId }) => {
          let share: { id: string };
          try {
            share = await createShare(supabase, userId, input, "iphone");
          } catch (problem) {
            if (problem instanceof Error && /selected pieces|too large/.test(problem.message)) throw apiError(400, problem.message);
            throw problem;
          }
          return { id: share.id, title: input.title, createdAt: new Date().toISOString(), url: linkFor(share.id) };
        },
      }),
    ),
  },
});
