import type {
  Mood,
  Occasion,
  Outfit,
  Preferences,
  WardrobeItem,
  Weather,
} from "./types";

interface GenerateArgs {
  items: WardrobeItem[];
  occasion: Occasion;
  weather: Weather;
  mood: Mood;
  prefs: Preferences;
  avoidSignatures?: Set<string>;
  seed?: number;
  /** Ids of pieces to use first for tops, dresses and layers, when any exist. */
  preferNearFace?: Set<string> | undefined;
}

const rid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `o-${Math.random().toString(36).slice(2)}-${Date.now()}`;

const pick = <T,>(arr: T[], rng: () => number): T | undefined =>
  arr.length ? arr[Math.floor(rng() * arr.length)] : undefined;

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scoreItem(
  item: WardrobeItem,
  occasion: Occasion,
  weather: Weather,
  mood: Mood,
  prefs: Preferences,
): number {
  let s = 0;

  // Weather affinity
  if (weather === "Cold" && item.warmth === "warm") s += 3;
  if (weather === "Cold" && item.warmth === "light") s -= 2;
  if (weather === "Warm" && item.warmth === "light") s += 2;
  if (weather === "Warm" && item.warmth === "warm") s -= 3;
  if (weather === "Mild" && item.warmth === "medium") s += 1;
  if (weather === "Rainy" && item.name.toLowerCase().includes("windbreaker")) s += 4;

  // Season
  if (item.season === "all") s += 1;
  if (weather === "Cold" && item.season === "cold") s += 2;
  if (weather === "Warm" && item.season === "warm") s += 2;

  // Occasion → formality
  if (occasion === "Client meeting") {
    if (item.formality === "polished") s += 4;
    if (item.formality === "casual") s -= 3;
    if (mood !== "Creative" && item.name.toLowerCase().includes("denim")) s -= 2;
  }
  if (occasion === "Work") {
    if (item.formality === "polished") s += 2;
    if (item.formality === "smart-casual") s += 2;
  }
  if (occasion === "Casual") {
    if (item.formality === "casual") s += 2;
  }
  if (occasion === "Dinner") {
    if (item.formality === "polished") s += 3;
    if (item.pattern === "print" && mood !== "Minimal") s += 1;
  }
  if (occasion === "Travel") {
    if (item.warmth === "light") s += 2;
    if (item.name.toLowerCase().includes("travel")) s += 4;
    if (item.category === "accessory") s += 2;
    if (item.formality === "polished") s -= 1;
  }

  // Mood
  if (mood === "Minimal" && item.pattern === "solid") s += 2;
  if (mood === "Minimal" && item.pattern === "print") s -= 2;
  if (mood === "Creative" && item.pattern === "print") s += 3;
  if (mood === "Polished" && item.formality === "polished") s += 2;
  if (mood === "Relaxed" && item.formality === "casual") s += 2;

  // Preferences
  if (prefs.preferredColors.some((c) => item.color.toLowerCase().includes(c.toLowerCase())))
    s += 1;

  return s;
}

function best<T extends WardrobeItem>(
  pool: T[],
  occasion: Occasion,
  weather: Weather,
  mood: Mood,
  prefs: Preferences,
  rng: () => number,
): T | undefined {
  if (!pool.length) return undefined;
  const scored = pool
    .map((it) => ({ it, s: scoreItem(it, occasion, weather, mood, prefs) + rng() * 0.5 }))
    .sort((a, b) => b.s - a.s);
  // Slight randomness among top 3
  const top = scored.slice(0, Math.min(3, scored.length));
  return pick(top, rng)!.it;
}

function countPrints(items: (WardrobeItem | undefined)[]) {
  return items.filter((i) => i && i.pattern === "print").length;
}

export function generateOutfit(args: GenerateArgs): Outfit | null {
  const { items, occasion, weather, mood, prefs, avoidSignatures } = args;
  const rng = mulberry32(args.seed ?? Math.floor(Math.random() * 1e9));

  const nearFace = (pool: WardrobeItem[]) => {
    if (!args.preferNearFace) return pool;
    const preferred = pool.filter((i) => args.preferNearFace?.has(i.id));
    return preferred.length ? preferred : pool;
  };
  const tunics = items.filter((i) => i.category === "tunic");
  const tops = items.filter((i) => i.category === "top");
  const bottoms = items.filter((i) => i.category === "bottom");
  // Tunics can also stand in for a dress
  const dresses = nearFace([...items.filter((i) => i.category === "dress"), ...tunics]);
  const layers = nearFace(items.filter((i) => i.category === "layer"));
  const accessories = items.filter((i) => i.category === "accessory");
  const footwears = items.filter((i) => i.category === "footwear");
  // Tunics also work as tops over bottoms
  const topsAndTunics = nearFace([...tops, ...tunics]);

  const wantsThirdPiece =
    mood === "Polished" ||
    weather === "Cold" ||
    weather === "Rainy" ||
    occasion === "Work" ||
    occasion === "Client meeting";

  // Try several candidates and pick a valid one
  for (let attempt = 0; attempt < 25; attempt++) {
    // Base: dress OR top+bottom
    const useDress = dresses.length > 0 && rng() < (occasion === "Dinner" ? 0.5 : 0.25);

    let base: WardrobeItem[] = [];
    if (useDress) {
      const d = best(dresses, occasion, weather, mood, prefs, rng);
      if (d) base = [d];
    }
    if (!base.length) {
      const top = best(topsAndTunics, occasion, weather, mood, prefs, rng);
      const bottom = best(bottoms, occasion, weather, mood, prefs, rng);
      if (!top || !bottom) continue;
      base = [top, bottom];
    }

    let layer: WardrobeItem | undefined;
    if (wantsThirdPiece && layers.length) {
      const layerPool = layers.filter((l) => {
        if (weather === "Cold") return l.warmth !== "light" || l.name.includes("poncho");
        if (weather === "Warm") return l.warmth === "light";
        if (weather === "Rainy") return l.name.toLowerCase().includes("windbreaker") || l.warmth !== "light";
        return true;
      });
      layer = best(layerPool.length ? layerPool : layers, occasion, weather, mood, prefs, rng);
    }
    if (weather === "Cold" && !layer && layers.length) {
      layer = best(layers, occasion, weather, mood, prefs, rng);
    }

    // Accessories: pick up to one per subtype (neckwear, earrings, brooch/pin, other)
    const accessoryPicks: WardrobeItem[] = [];
    if (accessories.length && (mood !== "Minimal" || occasion === "Travel")) {
      const subtype = (a: WardrobeItem): "neck" | "earring" | "brooch" | "other" => {
        const n = a.name.toLowerCase();
        if (n.includes("scarf") || n.includes("snood") || n.includes("shawl") || n.includes("wrap")) return "neck";
        if (n.includes("earring")) return "earring";
        if (n.includes("brooch") || n.includes("pin")) return "brooch";
        return "other";
      };
      const groups = new Map<string, WardrobeItem[]>();
      accessories.forEach((a) => {
        const k = subtype(a);
        groups.set(k, [...(groups.get(k) ?? []), a]);
      });
      // Order matters for print budget below
      const order: Array<"neck" | "earring" | "brooch" | "other"> = ["earring", "brooch", "neck", "other"];
      const cap = mood === "Minimal" ? 1 : occasion === "Dinner" || mood === "Creative" ? 3 : 2;
      for (const key of order) {
        if (accessoryPicks.length >= cap) break;
        const pool = groups.get(key);
        if (!pool?.length) continue;
        const chosen = best(pool, occasion, weather, mood, prefs, rng);
        if (chosen) accessoryPicks.push(chosen);
      }
    }

    const footwear = best(footwears, occasion, weather, mood, prefs, rng);

    // Print collision: cap prints in the *garment* stack (base + layer + footwear).
    // Small jewelry-style accessories (earrings, brooch) don't count against the budget;
    // scarves do because they occupy the neckline.
    const printSensitive = (i: WardrobeItem) => {
      const n = i.name.toLowerCase();
      const isJewelry = n.includes("earring") || n.includes("brooch") || n.includes("pin");
      return !isJewelry;
    };
    const garmentStack = [...base, layer, footwear, ...accessoryPicks]
      .filter(Boolean)
      .filter((i) => printSensitive(i as WardrobeItem)) as WardrobeItem[];
    if (mood !== "Creative" && countPrints(garmentStack) > 1) {
      // drop print-heavy accessories (e.g. patterned scarf) first
      for (let i = accessoryPicks.length - 1; i >= 0; i--) {
        if (accessoryPicks[i].pattern === "print" && printSensitive(accessoryPicks[i])) {
          accessoryPicks.splice(i, 1);
        }
      }
      const recheck = [...base, layer, footwear, ...accessoryPicks]
        .filter(Boolean)
        .filter((i) => printSensitive(i as WardrobeItem)) as WardrobeItem[];
      if (countPrints(recheck) > 1) continue;
    }

    // Client meeting: denim only in smart-casual mood
    if (
      occasion === "Client meeting" &&
      layer &&
      layer.name.toLowerCase().includes("denim") &&
      mood !== "Relaxed" &&
      mood !== "Creative"
    ) {
      layer = layers.find((l) => !l.name.toLowerCase().includes("denim"));
    }

    const finalItems = [...base, layer, footwear, ...accessoryPicks].filter(Boolean) as WardrobeItem[];
    const sig = [...finalItems.map((i) => i.id)].sort().join("|");
    if (avoidSignatures?.has(sig)) continue;

    return {
      id: rid(),
      itemIds: finalItems.map((i) => i.id),
      rationale: buildRationale(finalItems, occasion, weather, mood),
      occasion,
      weather,
      mood,
      createdAt: Date.now(),
    };
  }

  return null;
}

function buildRationale(
  items: WardrobeItem[],
  occasion: Occasion,
  weather: Weather,
  mood: Mood,
): string {
  const has = (frag: string) => items.some((i) => i.name.toLowerCase().includes(frag));
  const parts: string[] = [];

  if (occasion === "Client meeting") {
    parts.push("Reads as considered without trying too hard, right register for a client room.");
  } else if (occasion === "Work") {
    parts.push("Polished enough for the office, still comfortable at 5pm.");
  } else if (occasion === "Travel") {
    parts.push("Comfort-first pieces that layer easily through airport temperature swings.");
  } else if (occasion === "Dinner") {
    parts.push("A dinner-ready look with one quiet statement piece to carry it.");
  } else {
    parts.push("Easy, put-together, low friction.");
  }

  if (weather === "Cold") parts.push("Warmth is doing its job with a proper third layer.");
  if (weather === "Warm") parts.push("Kept light so nothing feels heavy in the heat.");
  if (weather === "Rainy") parts.push("The windbreaker handles a shower without ruining the line.");
  if (weather === "Mild") parts.push("Mid-weight pieces suit a shifting-Melbourne kind of day.");

  const printCount = items.filter((i) => i.pattern === "print").length;
  if (printCount === 0 && mood === "Minimal") parts.push("Solid palette, nothing shouting.");
  if (printCount === 1) parts.push("One print anchors the look; everything else steps back.");
  if (printCount > 1 && mood === "Creative") parts.push("Two prints intentionally. Trust the mix.");

  if (has("scarf")) parts.push("The scarf softens the neckline and pulls the colours together.");
  if (has("poncho")) parts.push("Poncho adds warmth without bulk under the arms.");

  return parts.join(" ");
}

export function outfitSignature(o: Outfit): string {
  return [...o.itemIds].sort().join("|");
}
