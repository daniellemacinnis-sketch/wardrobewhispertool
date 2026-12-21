# Wardrobe Whisper

Create a polished mobile-first wardrobe styling web app called "Wardrobe Whisper" for Dan. It should help a user catalogue clothing from photos and suggest complete outfits based on occasion, weather, mood and comfort.

Build a functional first version with these requirements:

1. Dashboard
- Friendly heading: "What should I wear today?"
- Quick selectors for occasion (Work, Client meeting, Casual, Dinner, Travel), weather (Cold, Mild, Warm, Rainy), and style mood (Polished, Relaxed, Creative, Minimal).
- A prominent "Suggest an outfit" button.
- Show one recommended outfit card with top, bottom, layer, scarf/accessory and footwear suggestion, plus a short rationale.
- Buttons: "Try another", "Save outfit", and "Mark as worn".

2. Digital wardrobe
- Grid of wardrobe items with image cards and editable tags.
- Add-item flow that accepts an image and fields for category, colour, pattern, season, warmth, formality and notes.
- Filters by category, colour, season and formality.
- Include sample wardrobe data based on these initial items: black trousers; black long tunic; taupe top with red floral print; olive utility vest; dark denim jacket; black lightweight windbreaker; black tailored trousers; colourful floral scarves; grey travel trousers with a soft printed scarf; black-and-grey patterned long dress; charcoal cable-knit poncho.

3. Outfit generator logic
- Generate sensible combinations from the sample items.
- Avoid combining multiple competing prints unless the user selects Creative.
- Prefer a third piece such as jacket, vest, poncho or scarf for polished outfits.
- For client meetings, favour black trousers, the black tunic or floral top, denim only when styled smart-casual, and subtle scarves.
- For travel, prioritise comfortable trousers, lightweight layers and scarves.
- For cold weather, add the poncho or jacket.
- Explain why each outfit works.

4. Outfit history
- Saved outfits and recently worn outfits.
- Avoid suggesting the exact same outfit within seven days unless the user asks.

5. Style and UX
- Elegant, warm and grown-up, not fashion-influencer glossy.
- Palette: soft ivory, charcoal, muted olive and dusty rose, with high contrast and accessible typography.
- Use card-based UI, generous spacing, simple icons and smooth micro-interactions.
- Responsive for desktop and phone.
- Provide realistic empty states and validation.

6. Technical scope
- Front-end working prototype with local storage persistence for wardrobe items, preferences, saved outfits and history.
- No login required for this first version.
- Include a clear settings screen where the user can set preferred colours, disliked combinations, comfort priorities and default Melbourne weather assumptions.
- Seed the app with the listed sample wardrobe items using tasteful placeholder garment illustrations or colour/pattern cards because source photos are not attached.

The app should feel immediately useful and demonstrate the full user journey from wardrobe catalogue to outfit recommendation.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://wardrobewhispertool.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/aea43646-ed98-49c5-b5ec-c576ce77c1d6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
