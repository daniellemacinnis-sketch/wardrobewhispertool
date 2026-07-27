import { createFileRoute } from "@tanstack/react-router";

/**
 * Server route: enhance a user photo into a polished catalogue flat-lay
 * using Gemini image editing via Lovable AI Gateway. Applies user toggles
 * for auto-crop, background removal, straightening, brightness and wrinkle
 * smoothing as instruction modifiers.
 *
 * POST body: { image: "data:image/...;base64,...", opts: { autoCrop, removeBg, straighten, brighten, smoothWrinkles } }
 * Response:  { image: "data:image/png;base64,..." }
 */

const PROMPT_BASE =
  "You are a fashion catalogue retoucher. Transform this garment photo into a polished e-commerce flat-lay. " +
  "Preserve the real colour, print, silhouette, buttons and stitching exactly — do not restyle or change the garment. " +
  "For shoes, present them as a neat top-down pair. Studio lighting, no props, no text, no watermarks.";

function buildPrompt(opts: {
  autoCrop?: boolean;
  removeBg?: boolean;
  straighten?: boolean;
  brighten?: boolean;
  smoothWrinkles?: boolean;
}): string {
  const mods: string[] = [];
  if (opts.removeBg !== false)
    mods.push(
      "Remove the hanger, room, drawers, floor and any people or pets. Place the garment on a clean warm-white (#F5EFE6) seamless background.",
    );
  if (opts.autoCrop !== false)
    mods.push("Auto-crop and centre the garment with generous negative space.");
  if (opts.straighten !== false)
    mods.push("Straighten the garment and correct perspective so it lies flat and symmetrical.");
  if (opts.brighten !== false)
    mods.push("Brighten evenly, correct white balance to warm daylight, no hot spots or hard shadows — just a soft even shadow beneath.");
  if (opts.smoothWrinkles !== false)
    mods.push("Smooth wrinkles and creases while keeping natural fabric drape and texture.");
  return [PROMPT_BASE, ...mods].join(" ");
}

export const Route = createFileRoute("/api/enhance")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const key = process.env.LOVABLE_API_KEY;
        if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

        let body: {
          image?: string;
          opts?: {
            autoCrop?: boolean;
            removeBg?: boolean;
            straighten?: boolean;
            brighten?: boolean;
            smoothWrinkles?: boolean;
          };
        };
        try {
          body = await request.json();
        } catch {
          return new Response("Invalid JSON", { status: 400 });
        }

        if (!body.image || typeof body.image !== "string") {
          return new Response("Missing image", { status: 400 });
        }

        const prompt = buildPrompt(body.opts ?? {});

        const upstream = await fetch(
          "https://ai.gateway.lovable.dev/v1/images/generations",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${key}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-3.1-flash-image",
              messages: [
                {
                  role: "user",
                  content: [
                    { type: "text", text: prompt },
                    { type: "image_url", image_url: { url: body.image } },
                  ],
                },
              ],
              modalities: ["image", "text"],
            }),
          },
        );

        if (!upstream.ok) {
          const text = await upstream.text().catch(() => "");
          if (upstream.status === 429)
            return Response.json({ error: "Rate limit reached — try again in a moment." }, { status: 429 });
          if (upstream.status === 402)
            return Response.json({ error: "AI credits exhausted — top up in Settings → Workspace to keep enhancing." }, { status: 402 });
          return Response.json({ error: `Enhance failed (${upstream.status}): ${text.slice(0, 200)}` }, { status: 500 });
        }

        const data = (await upstream.json()) as { data?: Array<{ b64_json?: string }> };
        const b64 = data.data?.[0]?.b64_json;
        if (!b64) {
          return Response.json({ error: "The model didn't return an image — please try again." }, { status: 502 });
        }

        return Response.json({ image: `data:image/png;base64,${b64}` });
      },
    },
  },
});
