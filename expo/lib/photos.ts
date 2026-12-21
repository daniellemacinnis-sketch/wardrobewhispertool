import { requireOptionalNativeModule } from "expo";
import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

type Picker = typeof import("expo-image-picker");

// The photo picker is part of the phone app itself, so an older install can lack it: check before loading it.
export const photosAvailable = Platform.OS === "web" || !!requireOptionalNativeModule("ExponentImagePicker");
const picker: Picker | null = photosAvailable ? (require("expo-image-picker") as Picker) : null;
export const cameraAvailable = photosAvailable && Platform.OS !== "web";

type Manipulator = typeof import("expo-image-manipulator");
// Resizing ships with the phone app too, so an older install can lack it.
const manipulator: Manipulator | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoImageManipulator") ? (require("expo-image-manipulator") as Manipulator) : null;

const LOCAL = "local:";

/** A photo that lives only on this phone and still has to be sent to the account. */
export const isDevicePhoto = (stored: string | undefined): stored is string => !!stored && (stored.startsWith(LOCAL) || stored.startsWith("data:"));

const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
function toBase64(bytes: Uint8Array) {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i] ?? 0;
    const b = bytes[i + 1] ?? 0;
    const c = bytes[i + 2] ?? 0;
    out += B64[a >> 2]! + B64[((a & 3) << 4) | (b >> 4)]! + (i + 1 < bytes.length ? B64[((b & 15) << 2) | (c >> 6)]! : "=") + (i + 2 < bytes.length ? B64[c & 63]! : "=");
  }
  return out;
}

/** Shrinks a photo on this phone and returns it ready to send to the account. */
export async function photoPayload(stored: string): Promise<{ base64: string; contentType: "image/jpeg" | "image/png" }> {
  const uri = photoUri(stored);
  if (manipulator) {
    const image = await manipulator.ImageManipulator.manipulate(uri).resize({ width: 900 }).renderAsync();
    const saved = await image.saveAsync({ compress: 0.7, format: manipulator.SaveFormat.JPEG, base64: true });
    if (saved.base64) return { base64: saved.base64, contentType: "image/jpeg" };
  }
  if (stored.startsWith("data:")) {
    const [head = "", body = ""] = stored.split(",");
    return { base64: body, contentType: head.includes("png") ? "image/png" : "image/jpeg" };
  }
  return { base64: toBase64(await new File(uri).bytes()), contentType: "image/jpeg" };
}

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
