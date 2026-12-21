# Wardrobe Whisper

Wardrobe Whisper is a free styling app by Small Biz Prompt Shop. It turns the clothes you already own into outfits for the day, tuned to the occasion, the weather and your mood.

**[Try Wardrobe Whisper free](https://wardrobewhispertool.lovable.app)**: no download needed, works on your phone or computer, and you can try the sample wardrobe before you sign up.

![Wardrobe Whisper's Today screen: What should I wear today?](docs/screenshot-today.png)

## What it does

- **Today:** an outfit suggestion for the day ahead, with a short reason why it works.
- **Wardrobe:** photograph your pieces, tidy the photos and sort every piece by colour and type.
- **Starter basics:** fill a wardrobe in a minute from 27 drawn basics, then swap in your own photos later.
- **Colour palette:** a seven-question quiz that finds your seasonal palette and marks which pieces suit you.
- **Capsules and Looks:** small sets that work together, and saved outfits to wear again.
- **Insights:** what you wear, what you never wear and where the gaps are.
- **Sharing:** A5 outfit and palette cards, Instagram Story images and opt-in public showcases.

Visitors can try a sample wardrobe or continue without an account. Signed-in wardrobes and photos are private to each account, and people can delete their account and photos from Settings.

## How it is built

- Built and edited in [Lovable](https://lovable.dev). Changes made in Lovable sync to this repository, and commits pushed to `main` sync back to Lovable.
- TanStack Start, React, TypeScript, Tailwind CSS and shadcn/ui.
- Lovable Cloud for sign-in, database, private photo storage and hosting.

## Working on the code

Most changes are made in Lovable. To run it locally:

```
bun install
bun run dev
```

Keep `main` in a working state and never force push, because Lovable keeps its project history from this branch. Design decisions and conventions are in `AGENTS.md`; the current work list is in `roadmap.md`. The original build brief is in `docs/original-brief.md`.

## Coming next

An iPhone app for the Apple App Store, built with Lovable's native mobile builder.

## Feedback

Found a bug or have an idea? Use **Give feedback** at the bottom of any page in the app, or open an issue here.

## Owner

Made in Melbourne by Small Biz Prompt Shop, a brand of MacInnis Marketing. https://www.smallbizpromptshop.com.au

Copyright 2026 MacInnis Marketing. All rights reserved. The code is shared so you can see how the app is built; it is not licensed for reuse.
