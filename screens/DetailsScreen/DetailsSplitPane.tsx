import React, { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import type { DetailsLayout } from "yep/screens/DetailsScreen/layout";

export type DetailsSplitPaneProps = {
  layout: DetailsLayout;
  primary: ReactNode;
  secondary: ReactNode;
};

export function DetailsSplitPane({
  layout,
  primary,
  secondary,
}: DetailsSplitPaneProps) {
  return (
    <View style={styles.row}>
      <View style={[styles.primary, { width: layout.leftPaneWidth }]}>
        {primary}
      </View>
      <View style={[styles.secondary, { width: layout.rightPaneWidth }]}>
        {secondary}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flex: 1,
    flexDirection: "row",
  },
  primary: {
    flexShrink: 0,
  },
  secondary: {
    flex: 1,
    overflow: "hidden",
  },
});
