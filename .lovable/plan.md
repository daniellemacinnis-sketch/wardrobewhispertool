# Weekly outfit planner

Add a **Week** view on the Today screen where you plan an outfit for each day Mon–Sun, generate suggestions on demand, and drag an outfit from one day onto another to swap them.

## What you'll see

Today screen gains a two-tab header:

- **Today** — the current single-day board (unchanged)
- **Week** — horizontal strip of 7 day cards (Mon → Sun, current week)

Each day card shows:
- Day label + date ("Mon 27")
- Either the planned outfit board (compact) or an empty "Plan a look" tile
- On the outfit: a small drag handle, a "Shuffle" button (regenerate), and a "Clear" button
- Week navigation: ‹ prev week · **This week** · next week ›

## Interactions

- **Plan a look** on an empty day → generates an outfit using current weather/mood defaults and pins it to that date.
- **Drag** an outfit card from one day onto another day → the two outfits swap positions (empty target = move).
- **Shuffle** → regenerates that day's outfit while keeping the date pinned.
- **Wore this** → marks worn (existing history flow), keeps the plan.
- Plans persist across page reloads and appear on the single-day Today card when the plan matches today's date.

## Technical details

Data:
- New localStorage bucket `ww:plans:v1` = `Record<isoDate, Outfit>`.
- New store hook `useWeekPlan()` in `src/lib/wardrobe/store.ts`: `{ plans, planFor(date), setPlan(date, outfit), clearPlan(date), swapPlans(a, b) }`. Emits via the existing `emit()` cross-tab sync.
- ISO date helpers (`toISODate`, `startOfWeekMon`, `addDays`) in a small `src/lib/wardrobe/date.ts` — no new deps.

UI:
- New component `src/components/wardrobe/WeekPlanner.tsx` renders the 7-day strip.
- New compact variant `OutfitCardCompact` (or a `compact` prop on `OutfitCard`) — thumbnail flat-lay row, occasion/weather chips only, no rationale body.
- Drag & drop uses **native HTML5 DnD** (draggable div + `onDragOver`/`onDrop`) — no new dependency. Touch fallback: long-press → "Move to…" popover listing the other 6 days.
- Today route (`src/routes/index.tsx`) wraps existing content in shadcn `<Tabs>` with `Today` / `Week`; default tab = `Today`.

Generator wiring:
- Reuses `generateOutfit()` with current mood/weather/occasion selection and existing `avoidSignatures` set so a week of plans stays varied.

Out of scope:
- No monthly calendar, no recurring plans, no cross-week drag, no server sync (localStorage only, consistent with the rest of the app).
