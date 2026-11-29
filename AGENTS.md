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
- Public screens retain device-only guest mode; authenticated wardrobe contents use an owner-only cloud row, while one-to-one display names and preferences live in profiles.
- A single root auth provider owns identity transitions and account hydration; account data stays in memory and is cleared on sign-out to avoid leaking another person's wardrobe on shared devices.
- Store originals and enhanced uploads in an owner-scoped private image bucket; persist paths and regenerate temporary image URLs when loading account data.
- Keep Bun-run account isolation and export-selection tests in tests/ outside the browser TypeScript compilation, because the test runtime is not an app dependency.
