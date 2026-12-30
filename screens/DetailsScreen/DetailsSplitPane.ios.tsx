import { ArrangementView, Host, RNHostView, ZStack } from "@expo/ui/swift-ui";
import {
  arrangementViewStyle,
  frame,
  splitArrangementLayoutRatio,
} from "@expo/ui/swift-ui/modifiers";
import React, { ReactNode } from "react";
import { StyleSheet, View } from "react-native";

import type { DetailsLayout } from "yep/screens/DetailsScreen/layout";
import { supportsArrangementView } from "yep/utils";

export type DetailsSplitPaneProps = {
  layout: DetailsLayout;
  primary: ReactNode;
  secondary: ReactNode;
};

const fill = frame({ maxWidth: Infinity, maxHeight: Infinity });
const halfRatio = splitArrangementLayoutRatio(0.5);

export function DetailsSplitPane({
  layout,
  primary,
  secondary,
}: DetailsSplitPaneProps) {
  if (!supportsArrangementView) {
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

  return (
    <Host style={styles.host} ignoreSafeArea="all">
      <ArrangementView modifiers={[arrangementViewStyle("split"), fill]}>
        <ArrangementView.Primary>
          <ZStack modifiers={[fill, halfRatio]}>
            <RNHostView>
              <View style={styles.pane}>{primary}</View>
            </RNHostView>
          </ZStack>
        </ArrangementView.Primary>
        <ArrangementView.Secondary>
          <ZStack modifiers={[fill, halfRatio]}>
            <RNHostView>
              <View style={styles.pane}>{secondary}</View>
            </RNHostView>
          </ZStack>
        </ArrangementView.Secondary>
      </ArrangementView>
    </Host>
  );
}

const styles = StyleSheet.create({
  host: {
    flex: 1,
  },
  pane: {
    flex: 1,
    overflow: "hidden",
  },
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
