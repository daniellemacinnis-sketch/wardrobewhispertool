import { requireOptionalNativeModule } from "expo";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

type Picker = typeof import("expo-image-picker");

// The photo picker is part of the phone app itself, so an older install can lack it: check before loading it.
export const photosAvailable = Platform.OS === "web" || !!requireOptionalNativeModule("ExponentImagePicker");
const picker: Picker | null = photosAvailable ? (require("expo-image-picker") as Picker) : null;
export const cameraAvailable = photosAvailable && Platform.OS !== "web";

const LOCAL = "local:";

/** Lets the person choose or take one photo. Returns what to store on the piece, or null when they cancel or refuse. */
export async function pickPhoto(source: "library" | "camera"): Promise<string | null> {
  if (!picker) return null;
  const options = { mediaTypes: ["images" as const], quality: 0.8, allowsEditing: true, aspect: [4, 5] as [number, number], base64: Platform.OS === "web" };
  if (source === "camera") {
    const permission = await picker.requestCameraPermissionsAsync();
    if (!permission.granted) return null;
  }
  const result = source === "camera" ? await picker.launchCameraAsync(options) : await picker.launchImageLibraryAsync(options);
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  if (Platform.OS === "web") return asset.base64 ? `data:${asset.mimeType ?? "image/jpeg"};base64,${asset.base64}` : asset.uri;
  // Keep a copy that outlives the picker's temporary file. Only the file name is stored, because the folder moves with app updates.
  const name = `piece-${Date.now().toString(36)}.jpg`;
  new File(asset.uri).copy(new File(Paths.document, name));
  return LOCAL + name;
}

/** Turns a stored photo value into something an image can load. */
export function photoUri(stored: string): string {
  return stored.startsWith(LOCAL) ? new File(Paths.document, stored.slice(LOCAL.length)).uri : stored;
}

export function deletePhoto(stored: string | undefined) {
  if (!stored?.startsWith(LOCAL)) return;
  try {
    new File(Paths.document, stored.slice(LOCAL.length)).delete();
  } catch {
    // Already gone.
  }
}
