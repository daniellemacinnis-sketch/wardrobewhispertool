import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fbf9f4",
    foreground: "#2b2724",
    card: "#fffdf9",
    cardForeground: "#2b2724",
    primary: "#5f6b3a",
    primaryForeground: "#fbf9f4",
    secondary: "#f1dcd8",
    secondaryForeground: "#5a2f2b",
    muted: "#f1eee6",
    mutedForeground: "#6b645c",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#e7e2d8",
    input: "#f1eee6",
  },
  dark: {
    background: "#1c1a18",
    foreground: "#f4f1ea",
    card: "#262321",
    cardForeground: "#f4f1ea",
    primary: "#b9c48a",
    primaryForeground: "#1c1a18",
    secondary: "#4a2f2c",
    secondaryForeground: "#f4e4e0",
    muted: "#2e2b28",
    mutedForeground: "#b3aca1",
    destructive: "#ff6b5e",
    destructiveForeground: "#1c1a18",
    border: "#3a3633",
    input: "#2e2b28",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// Fraunces carries the wordmark and headings, as on the website.
export const serif = { regular: "Fraunces_400Regular", medium: "Fraunces_500Medium", semibold: "Fraunces_600SemiBold" } as const;
