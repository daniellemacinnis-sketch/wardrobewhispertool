import { createFileRoute } from "@tanstack/react-router";

import { UploadPhotoInput, UploadedPhoto } from "@/lib/api-schemas/account";
import { apiError, apiHandlers, apiPost } from "@/lib/api-route";

export const Route = createFileRoute("/api/public/account/photos")({
  server: {
    handlers: apiHandlers(
      apiPost({
        name: "uploadPhoto",
        summary: "Stores one photo of a piece in the signed-in person's private photo folder.",
        input: UploadPhotoInput,
        output: UploadedPhoto,
        handler: async ({ input, supabase, userId }) => {
          let bytes: Uint8Array;
          try {
            bytes = Uint8Array.from(atob(input.base64), (character) => character.charCodeAt(0));
          } catch {
            throw apiError(400, "The photo could not be read");
          }
          const path = `${userId}/${crypto.randomUUID()}`;
          const bucket = supabase.storage.from("wardrobe-private");
          const uploaded = await bucket.upload(path, bytes, { contentType: input.contentType });
          if (uploaded.error) throw uploaded.error;
          const link = await bucket.createSignedUrl(path, 3600);
          if (link.error) throw link.error;
          return { path, url: link.data.signedUrl };
        },
      }),
    ),
  },
});
