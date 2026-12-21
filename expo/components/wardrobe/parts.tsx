import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Platform, Pressable, ScrollView, Text, View, type TextProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G, Path } from "react-native-svg";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { Button } from "@/components/ui/Button";
import { photoUri } from "@/lib/photos";
import { retryAccount, useAccount } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { serif, space, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { isSampleItem } from "@/lib/wardrobe/seed";
import { ART_LINE_WIDTH, ART_VIEWBOX, STARTER_ART, artStrokes } from "@/lib/wardrobe/starter-art";
import type { WardrobeItem } from "@/lib/wardrobe/types";

/** Serif heading in the wordmark's face. */
export function Heading({ size = 34, className, style, ...props }: TextProps & { size?: number }) {
  return (
    <Text
      accessibilityRole="header"
      className={cn("text-foreground", className)}
      style={[{ fontFamily: serif.medium, fontSize: size, lineHeight: Math.round(size * 1.2), letterSpacing: size >= 28 ? -0.4 : 0 }, style]}
      {...props}
    />
  );
}

/** Padding a tab screen's scroll content needs at the top and bottom on each platform. */
export function useTabPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  if (Platform.OS === "ios") return { paddingTop: space.stack, paddingBottom: space.group };
  return { paddingTop: insets.top + space.inset, paddingBottom: clearance + space.inset };
}

/** Flat outline drawing of a starter cut, filled with the piece's colour. */
export function StarterArt({ cut, fill }: { cut: string; fill: string }) {
  const art = STARTER_ART[cut];
  if (!art) return null;
  const { outline, detail } = artStrokes(fill);
  return (
    <Svg viewBox={ART_VIEWBOX} width="100%" height="100%">
      <G fill={fill} stroke={outline} strokeWidth={ART_LINE_WIDTH} strokeLinejoin="round" strokeLinecap="round">
        {art.body.map((d) => (
          <Path key={d} d={d} />
        ))}
      </G>
      <G fill="none" stroke={detail} strokeWidth={ART_LINE_WIDTH} strokeLinejoin="round" strokeLinecap="round">
        {art.lines?.map((d) => (
          <Path key={d} d={d} />
        ))}
      </G>
      <G fill={detail}>
        {art.dots?.map(([x, y]) => (
          <Circle key={`${x}-${y}`} cx={x} cy={y} r={1.1} />
        ))}
      </G>
    </Svg>
  );
}

/** A piece as its photo, its starter drawing, or a swatch of its colour when it has neither. */
export function GarmentPicture({ item, className }: { item: WardrobeItem; className?: string }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={item.name}
      className={cn("aspect-[4/5] w-full overflow-hidden rounded-control border-hairline border-foreground/10 bg-card", className)}
    >
      {item.imageUrl ? (
        <Image source={{ uri: photoUri(item.imageUrl) }} style={{ flex: 1 }} contentFit="cover" transition={200} />
      ) : item.cut && STARTER_ART[item.cut] ? (
        <View className="flex-1 p-stack">
          <StarterArt cut={item.cut} fill={item.colorHex} />
        </View>
      ) : (
        <View className="flex-1 items-center justify-center">
          <View className="h-[56px] w-[56px] rounded-full border-hairline border-foreground/10" style={{ backgroundColor: item.colorHex }} />
        </View>
      )}
    </View>
  );
}

export function pieceTag(item: WardrobeItem) {
  if (isSampleItem(item.id)) return "Sample";
  if (item.starter) return "Starter";
  return "";
}

/** One selectable pill, at least 44 pt tall to the finger. */
export function Chip({ label, selected, onPress, swatch }: { label: string; selected: boolean; onPress: () => void; swatch?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      className="min-h-[44px] justify-center active:opacity-70"
    >
      <View className={cn("min-h-[36px] flex-row items-center gap-stack rounded-full px-inset", selected ? "bg-primary" : "bg-muted")}>
        {swatch ? <View className="h-[16px] w-[16px] rounded-full border-hairline border-foreground/20" style={{ backgroundColor: swatch }} /> : null}
        <Text className={cn("text-[15px]", selected ? "font-semibold text-primary-foreground" : "text-foreground")}>{label}</Text>
      </View>
    </Pressable>
  );
}

/** A labelled set of choices that scrolls sideways off the right edge. */
export function ChoiceRow<T extends string>({ label, options, value, onChange }: { label: string; options: readonly T[]; value: T; onChange: (value: T) => void }) {
  return (
    <View className="gap-inline">
      <Text className="px-margin text-[13px] text-muted-foreground">{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
        {options.map((option) => (
          <Chip key={option} label={option} selected={option === value} onPress={() => onChange(option)} />
        ))}
      </ScrollView>
    </View>
  );
}

/** The dusty rose swing tag that carries a styling note. */
export function SwingTag({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="rounded-card bg-secondary p-inset" style={{ borderTopLeftRadius: 6 }}>
      <Text className="text-[13px] font-semibold text-secondary-foreground">{title}</Text>
      <Text className="mt-inline text-[17px] leading-[24px] text-secondary-foreground" style={{ fontFamily: serif.regular }}>
        {children}
      </Text>
    </View>
  );
}

/** The pieces of one outfit laid side by side, wrapping onto a second line. */
export function OutfitBoard({ items, onPressItem }: { items: WardrobeItem[]; onPressItem?: (item: WardrobeItem) => void }) {
  const width = items.length <= 2 ? "48%" : "31%";
  return (
    <View className="flex-row flex-wrap justify-center gap-stack">
      {items.map((item) => (
        <Pressable key={item.id} disabled={!onPressItem} onPress={() => onPressItem?.(item)} style={{ width }} className="active:opacity-80" accessibilityLabel={item.name}>
          <GarmentPicture item={item} />
          <Text numberOfLines={2} className="mt-inline text-[13px] text-muted-foreground">
            {item.name}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

/** A row of small pictures for a look or a capsule. */
export function PieceStrip({ items, size = 64 }: { items: WardrobeItem[]; size?: number }) {
  return (
    <View className="flex-row gap-stack">
      {items.slice(0, 5).map((item) => (
        <View key={item.id} style={{ width: size }}>
          <GarmentPicture item={item} />
        </View>
      ))}
    </View>
  );
}

/** A plain list row that opens something. */
export function LinkRow({ icon, android, title, detail, onPress, last }: { icon: Parameters<typeof symbolProps>[0]; android?: string; title: string; detail?: string; onPress: () => void; last?: boolean }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[64px] flex-row items-center gap-item px-inset active:bg-muted">
      <SymbolView {...symbolProps(icon, android ? { android: android as never } : {})} size={24} tintColor={c.primary} />
      <View className={cn("min-h-[64px] flex-1 flex-row items-center gap-stack py-item", last ? "" : "border-b-hairline border-border")}>
        <View className="flex-1">
          <Text className="text-[17px] text-foreground">{title}</Text>
          {detail ? <Text className="text-[15px] text-muted-foreground">{detail}</Text> : null}
        </View>
        <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={c.mutedForeground} />
      </View>
    </Pressable>
  );
}

/** Says when a signed-in account's wardrobe is still on its way, or did not arrive or save. Nothing while all is well. */
export function AccountNotice() {
  const account = useAccount();
  if (!account.userId) return null;
  if (account.status === "loading") {
    return (
      <View accessibilityLiveRegion="polite" className="mx-margin gap-stack rounded-card bg-card p-inset">
        <Text className="text-[15px] text-muted-foreground">Loading your wardrobe from your account</Text>
        <View className="h-[12px] w-[70%] rounded-full bg-muted" />
        <View className="h-[12px] w-[45%] rounded-full bg-muted" />
      </View>
    );
  }
  if (!account.problem) return null;
  return (
    <View accessibilityRole="alert" className="mx-margin gap-stack rounded-card bg-card p-inset">
      <Text className="text-[17px] leading-[22px] text-foreground">{account.problem}</Text>
      <Button variant="tinted" onPress={retryAccount}>
        Try again
      </Button>
    </View>
  );
}
