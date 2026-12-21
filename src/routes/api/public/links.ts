import { createFileRoute } from "@tanstack/react-router";

import { AppLinks } from "@/lib/api-schemas/account";
import { apiGet, apiHandlers } from "@/lib/api-route";
import { CONTACT_EMAIL, SITE_URL } from "@/lib/site";

export const Route = createFileRoute("/api/public/links")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getAppLinks",
        summary: "The website pages the phone app sends people to.",
        public: true,
        output: AppLinks,
        handler: () => {
          const site = (process.env["LOVABLE_SITE_URL"] || SITE_URL).replace(/\/$/, "");
          return { siteUrl: site, resetPasswordUrl: `${site}/reset-password`, privacyUrl: `${site}/privacy`, supportUrl: `${site}/support`, contactEmail: CONTACT_EMAIL };
        },
      }),
    ),
  },
});
