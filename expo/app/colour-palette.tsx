import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Heading, SwingTag } from "@/components/wardrobe/parts";
import { readable } from "@/lib/layout";
import { useSavedPalette } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { space, useThemeColors } from "@/lib/theme";
import {
  COLOUR_QUESTIONS,
  COMPLIMENT_LIMIT,
  COMPLIMENT_SWATCHES,
  COMPLIMENT_TITLE,
  DRAPING_NOTE,
  DYED_HAIR_INDEX,
  DYED_HAIR_OPTIONS,
  DYED_HAIR_TITLE,
  EMPTY_ANSWERS,
  PALETTES,
  QUESTION_COUNT,
  answerComplete,
  scoreColourAnswers,
  type ColourAnswers,
  type Palette,
  type Swatch,
} from "@/lib/wardrobe/colour-palette";

export default function ColourPaletteScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { saved, palette, savePalette } = useSavedPalette();
  const [answers, setAnswers] = useState<ColourAnswers>(EMPTY_ANSWERS);
  const [step, setStep] = useState(0);
  const [taking, setTaking] = useState(!saved);
  const [draft, setDraft] = useState<Palette | null>(null);

  const shown = taking ? draft : palette;
  const content = { paddingHorizontal: space.margin, paddingTop: space.stack, paddingBottom: insets.bottom + space.group, gap: space.inset };

  if (shown) {
    const unsaved = taking && !!draft;
    return (
      <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, content]}>
        <View>
          <Text className="text-[15px] text-muted-foreground">{unsaved ? "Your result" : "Your palette"}</Text>
          <Heading>{shown.name}</Heading>
        </View>
        <SwingTag title="What it means">{shown.meaning}</SwingTag>
        <Swatches title="Your 16 best colours" swatches={shown.best} />
        <Swatches title="Best neutrals" swatches={shown.neutrals} />
        <Swatches title="Keep away from the face" swatches={shown.away} />
        <View className="min-h-[44px] flex-row items-center rounded-card bg-card px-inset">
          <Text className="flex-1 text-[17px] text-foreground">Best metal</Text>
          <Text className="text-[17px] text-muted-foreground">{shown.metal}</Text>
        </View>
        <Text className="text-[13px] leading-[18px] text-muted-foreground">{DRAPING_NOTE}</Text>
        {unsaved ? (
          <Button
            className="min-h-[52px]"
            onPress={() => {
              savePalette({ answers, result: scoreColourAnswers(answers), savedAt: new Date().toISOString() });
              setTaking(false);
              setDraft(null);
              toast.show({ message: "Palette saved" });
            }}
          >
            Save to my profile
          </Button>
        ) : (
          <Button className="min-h-[52px]" onPress={() => router.dismissTo("/wardrobe")}>
            See my wardrobe in my palette
          </Button>
        )}
        <Button
          variant="tinted"
          onPress={() => {
            setAnswers(EMPTY_ANSWERS);
            setStep(0);
            setDraft(null);
            setTaking(true);
          }}
        >
          Retake the quiz
        </Button>
      </ScrollView>
    );
  }

  const last = step === QUESTION_COUNT - 1;
  const question = COLOUR_QUESTIONS[step];
  const choice = answers.choices[step] ?? -1;
  const choose = (index: number) => setAnswers((current) => ({ ...current, choices: current.choices.map((value, at) => (at === step ? index : value)) }));
  const toggleCompliment = (name: string) =>
    setAnswers((current) => {
      const has = current.compliments.includes(name);
      if (!has && current.compliments.length >= COMPLIMENT_LIMIT) return current;
      return { ...current, compliments: has ? current.compliments.filter((entry) => entry !== name) : [...current.compliments, name] };
    });

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={[readable, content, { paddingBottom: insets.bottom + 52 + space.group * 2 }]}>
        <View className="gap-stack">
          <Text className="text-[13px] text-muted-foreground">
            Question {step + 1} of {QUESTION_COUNT}
          </Text>
          <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: QUESTION_COUNT, now: step + 1 }} className="h-[6px] overflow-hidden rounded-full bg-muted">
            <View className="h-[6px] rounded-full bg-primary" style={{ width: `${((step + 1) / QUESTION_COUNT) * 100}%` }} />
          </View>
        </View>
        <Heading size={28}>{question ? question.title : COMPLIMENT_TITLE}</Heading>
        {question ? (
          <View className="overflow-hidden rounded-card bg-card">
            {question.options.map((option, index) => (
              <OptionRow key={option.label} label={option.label} selected={choice === index} last={index === question.options.length - 1} onPress={() => choose(index)} />
            ))}
          </View>
        ) : (
          <>
            <Text className="text-[15px] text-muted-foreground">Pick up to three. You can also skip this one.</Text>
            <View className="flex-row flex-wrap gap-stack">
              {COMPLIMENT_SWATCHES.map((swatch) => {
                const selected = answers.compliments.includes(swatch.name);
                return (
                  <Pressable
                    key={swatch.name}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={swatch.name}
                    onPress={() => toggleCompliment(swatch.name)}
                    style={{ width: "31%" }}
                    className="min-h-[44px] active:opacity-70"
                  >
                    <View className="h-[64px] items-end justify-start rounded-control border-hairline border-foreground/10 p-inline" style={{ backgroundColor: swatch.hex }}>
                      {selected ? <SelectedMark /> : null}
                    </View>
                    <Text className={`mt-inline text-[13px] ${selected ? "font-semibold text-foreground" : "text-muted-foreground"}`}>{swatch.name}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        )}
        {step === 3 && choice === DYED_HAIR_INDEX ? (
          <>
            <Heading size={22}>{DYED_HAIR_TITLE}</Heading>
            <View className="overflow-hidden rounded-card bg-card">
              {DYED_HAIR_OPTIONS.map((label, index) => (
                <OptionRow
                  key={label}
                  label={label}
                  selected={answers.dyedHair === index}
                  last={index === DYED_HAIR_OPTIONS.length - 1}
                  onPress={() => setAnswers((current) => ({ ...current, dyedHair: index }))}
                />
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
      <View className="absolute inset-x-0 bottom-0 flex-row gap-stack bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + space.item }}>
        {step > 0 ? (
          <Button variant="tinted" className="min-h-[52px] flex-1" onPress={() => setStep(step - 1)}>
            Back
          </Button>
        ) : null}
        <Button
          className="min-h-[52px] flex-[2]"
          disabled={!answerComplete(answers, step)}
          onPress={() => {
            if (!last) return setStep(step + 1);
            setDraft(PALETTES[scoreColourAnswers(answers).season]);
          }}
        >
          {last ? "See my palette" : "Next"}
        </Button>
      </View>
    </View>
  );
}

function SelectedMark() {
  const c = useThemeColors();
  return (
    <View className="h-[24px] w-[24px] items-center justify-center rounded-full bg-background">
      <SymbolView {...symbolProps("checkmark")} size={14} tintColor={c.foreground} />
    </View>
  );
}

function OptionRow({ label, selected, last, onPress }: { label: string; selected: boolean; last: boolean; onPress: () => void }) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} className="min-h-[52px] flex-row items-center pl-inset active:bg-muted">
      <View className={`min-h-[52px] flex-1 flex-row items-center gap-stack pr-inset ${last ? "" : "border-b-hairline border-border"}`}>
        <Text className={`flex-1 text-[17px] ${selected ? "font-semibold text-foreground" : "text-foreground"}`}>{label}</Text>
        {selected ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} /> : null}
      </View>
    </Pressable>
  );
}

function Swatches({ title, swatches }: { title: string; swatches: Swatch[] }) {
  return (
    <View className="gap-stack">
      <Heading size={22}>{title}</Heading>
      <View className="flex-row flex-wrap gap-stack">
        {swatches.map((swatch) => (
          <View key={swatch.name} style={{ width: "23%" }}>
            <View className="h-[52px] rounded-control border-hairline border-foreground/10" style={{ backgroundColor: swatch.hex }} />
            <Text className="mt-inline text-[12px] leading-[15px] text-muted-foreground">{swatch.name}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
