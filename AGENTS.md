<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Wardrobe exports use a client-generated PNG with explicitly selected pieces and omit original photos and private notes, keeping sharing deliberate and portable.
- Public screens retain device-only guest mode, but the signed-out sample wardrobe is read-only; authenticated wardrobe contents use an owner-only cloud row, while one-to-one display names and preferences live in profiles.
- Signup attribution, email consent and daily activity are private account records; role-checked server functions produce the owner-only signup report and CSV, and self-deletion removes account rows and private photos.
- A single root auth provider owns identity transitions and account hydration; account data stays in memory and is cleared on sign-out to avoid leaking another person's wardrobe on shared devices.
- Store originals and enhanced uploads in an owner-scoped private image bucket; persist paths and regenerate temporary image URLs when loading account data.
- Keep Bun-run account isolation and export-selection tests in tests/ outside the browser TypeScript compilation, because the test runtime is not an app dependency.
- Planning tools store private collections and wishlists through the account store; suggested purchases remain wishlist items rather than owned garments to avoid corrupting outfit generation.
- Missing-piece shopping derives wishlist entries from the same account store and uses an optional piece search parameter for direct wishlist searches, avoiding duplicate purchase lists.
- Public showcases publish explicitly selected server-resolved garment snapshots in a separate public table; copy only enhanced image bytes and never publish private paths, originals, notes or account identities.
- Showcase rows default to unpublished; public reads require publication consent, while owners retain read access to their own rows, so private drafts cannot leak.
- Printable collections persist item references and generate an A5 PDF on demand, using the current signed photos instead of storing expired image URLs.
- Style quiz answers stay in the private account store; a pure scoring module ranks the shared ten-style catalogue and complete generator candidates without treating wishlist items as owned.
- Style-brand examples live in a presentation-only catalogue keyed to the shared styles, with research sources and no effect on quiz scoring or outfit generation.
- Style influencer galleries use credited archived photos stored through asset pointers, with in-app profile references rather than live social feeds or follow actions.
- Use a shared local inspiration-details dialog for social and retailer sources; a saved link may show its own share photo resolved server-side from an allowlisted content host, but never iframe blocked websites or imply saved notes are live provider content.
- Keep homepage shortcuts and rotating inspiration in a presentation-only module using the shared style catalogue and clothing-only trend flat lays; pause rotation for focus, pointer interaction and reduced-motion preferences so outfit generation and persistence remain unchanged.
- Saved A5 cards use a shared label-free, worn-position garment arrangement with edge-background cutouts; PDF rasterization follows DOM stacking and the same cutout canvases, with names and styling text below.
- The public app address lives only in src/lib/site.ts; cards, Story images, sitemap and canonicals read it so a domain change is one edit.
- Social sign-ups answer the source and email-consent questions once on a welcome dialog, shown while their profile has no email_consent_at; Skip records it so it never repeats.
- Visible copy and page titles use no em dashes; use a colon, comma or full stop.
- Brevo contact sync runs only in server code (brevo.server.ts) with BREVO_API_KEY; profiles.brevo_sync is writable only by the service role, and sync is retried on each sign-in until it matches consent, never blocking sign-up.
- AppShell owns the signed-out sample presentation scope, shared banner and seeded-piece labels so account wardrobes and public shared wardrobes are not mislabelled.
- Colour palette quiz answers and result live in profiles.colour_palette, surfaced through the account store under one key and never written for guests; scoring, the 12 palettes and nearest-colour badges stay in one pure module shared by Wardrobe, Insights, the planner, Missing pieces and the A5 palette card, so every screen agrees on a piece's badge.
- Starter basics are ordinary wardrobe items flagged starter with a cut id; the cut catalogue, colours and rules live in one pure module and the drawings in a data-only module, so every screen draws a starter piece from its cut and stored colour and no image is stored.
- The iPhone app lives in expo/ and keeps its own copies of the pure wardrobe modules (generator, colour palette, starter cuts and drawings) under expo/lib/wardrobe, using the website's storage keys so one account store can later serve both; change a rule in both copies.
- The iPhone app signs in with the website's accounts and reads and saves through the typed operations under src/routes/api/public; a signed-in wardrobe stays in memory on the phone and saves key by key, so website-only tools in the same account row are never overwritten, and photos are stored as private paths with temporary links made on the server.
- A showcase row carries a listed flag set from where it was published (showcase-rules.ts); public reads and the gallery require published and listed, while a single showcase opened by its link is read on the server by id, so unlisted share links work without being discoverable.
- The operator name and contact email live in src/lib/site.ts for the website and expo/lib/contact.ts for the iPhone app; change both together.
