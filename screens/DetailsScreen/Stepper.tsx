import React from "react";
import { View, Text, StyleSheet } from "react-native";

import type { EntryCounter } from "yep/graphql/mediaListEntry";
import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";

import { StepperButton } from "./StepperButton";

type Props = {
  label: string;
  counter: EntryCounter;
  icon?: React.ReactNode;
  formatValue?: (value: number) => string;
  compact?: boolean;
};

export function Stepper({ label, counter, icon, formatValue, compact }: Props) {
  return (
    <View
      style={[
        styles.stepperWithLabelContainer,
        compact && styles.stepperWithLabelContainerCompact,
      ]}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {icon}
        <Text
          style={[styles.stepperLabel, compact && styles.stepperLabelCompact]}
        >
          {label}
        </Text>
      </View>
      <View style={styles.stepperContainer}>
        <StepperButton
          type="decrement"
          compact={compact}
          disabled={!counter.canDecrement}
          onPress={counter.decrement}
        />
        <Text
          style={[styles.stepperCount, compact && styles.stepperCountCompact]}
        >
          {formatValue ? formatValue(counter.value) : counter.value}
        </Text>
        <StepperButton
          type="increment"
          compact={compact}
          disabled={!counter.canIncrement}
          onPress={counter.increment}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stepperWithLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 16,
  },
  stepperWithLabelContainerCompact: {
    marginBottom: 0,
    paddingVertical: 9,
  },
  stepperLabel: {
    fontSize: 16,
    color: darkTheme.text,
    fontFamily: Manrope.semiBold,
    textAlign: "center",
  },
  stepperLabelCompact: {
    fontSize: 15,
    textAlign: "left",
  },
  stepperContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  stepperCount: {
    fontSize: 16,
    color: darkTheme.text,
    fontFamily: Manrope.semiBold,
    textAlign: "center",
    minWidth: 72,
    paddingHorizontal: 4,
  },
  stepperCountCompact: {
    fontSize: 15,
    fontVariant: ["tabular-nums"],
    minWidth: 74,
    paddingHorizontal: 6,
  },
});
