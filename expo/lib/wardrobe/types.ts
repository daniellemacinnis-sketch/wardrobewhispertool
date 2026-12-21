export type Category =
  | "top"
  | "tunic"
  | "bottom"
  | "dress"
  | "layer"
  | "accessory"
  | "footwear";


export type Season = "all" | "warm" | "mild" | "cold";
export type Formality = "casual" | "smart-casual" | "polished";
export type Warmth = "light" | "medium" | "warm";
export type Pattern = "solid" | "print" | "textured";

export type Occasion = "Work" | "Client meeting" | "Casual" | "Dinner" | "Travel";
export type Weather = "Cold" | "Mild" | "Warm" | "Rainy";
export type Mood = "Polished" | "Relaxed" | "Creative" | "Minimal";

export interface WardrobeItem {
  id: string;
  name: string;
  category: Category;
  color: string;      // display name e.g. "black"
  colorHex: string;   // hex or oklch string for swatch
  pattern: Pattern;
  season: Season;
  warmth: Warmth;
  formality: Formality;
  notes?: string;
  imageUrl?: string;         // enhanced flat-lay (data url or CDN URL)
  originalImageUrl?: string; // the raw upload, kept for the before/after view
  imageStoragePath?: string;
  originalStoragePath?: string;
  favorite?: boolean;
  /** Added from the Starter basics library and still shown as a drawing. */
  starter?: boolean;
  /** Starter cut id, for example "crew-tee". */
  cut?: string;
  /** Plain garment type, for example "jeans". */
  garmentType?: string;
  createdAt: number;
}

export interface Outfit {
  id: string;
  itemIds: string[];  // resolved on read
  rationale: string;
  occasion?: Occasion;
  weather?: Weather;
  mood?: Mood;
  createdAt: number;
}

export interface OutfitHistoryEntry {
  outfit: Outfit;
  savedAt?: number;
  wornAt?: number;
  favorite?: boolean;
}

export interface Preferences {
  preferredColors: string[];
  dislikedCombos: string; // freeform
  comfortPriority: "low" | "medium" | "high";
  defaultWeather: Weather;
}
