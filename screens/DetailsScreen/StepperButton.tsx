import { Image } from "expo-image";
import { fbs } from "fbtee";
import React from "react";
import { StyleSheet } from "react-native";

import { PressableOpacity } from "yep/components/PressableOpacity";
import { darkTheme } from "yep/themes";

type Props = {
  onPress: () => void;
  disabled?: boolean;
  type: "increment" | "decrement";
  compact?: boolean;
};

export function StepperButton({ onPress, type, disabled, compact }: Props) {
  return (
    <PressableOpacity
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={String(
        type === "increment"
          ? fbs("Increase", "Stepper increase button accessibility label")
          : fbs("Decrease", "Stepper decrease button accessibility label"),
      )}
      style={compact ? styles.containerCompact : styles.container}
      borderRadius={compact ? 19 : 32}
    >
      <Image
        style={
          compact ? styles.stepperButtonIconCompact : styles.stepperButtonIcon
        }
        source={
          type === "increment"
            ? require("yep/assets/icons/progress-increment.png")
            : require("yep/assets/icons/progress-decrement.png")
        }
      />
    </PressableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: darkTheme.button,
    padding: 16,
  },
  containerCompact: {
    alignItems: "center",
    backgroundColor: darkTheme.button,
    height: 38,
    justifyContent: "center",
    width: 38,
  },
  stepperButtonIcon: {
    height: 16,
    width: 16,
    tintColor: darkTheme.text,
  },
  stepperButtonIconCompact: {
    height: 14,
    tintColor: darkTheme.text,
    width: 14,
  },
});
