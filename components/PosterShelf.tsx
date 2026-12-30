import type { Href } from "expo-router";
import React from "react";
import { FlatList, StyleSheet, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PosterAndTitle } from "yep/components/PosterAndTitle";

type ShelfPoster = {
  id: number;
  uri: string;
  title: string | undefined;
  kind?: "media" | "character";
  screenshotKey?: string;
  href: Href;
  size: "large" | "profile";
};

function keyExtractor(poster: ShelfPoster) {
  return `${poster.id}`;
}

function renderPoster({ item }: { item: ShelfPoster }) {
  return (
    <PosterAndTitle
      size={item.size}
      uri={item.uri}
      title={item.title}
      kind={item.kind}
      screenshotKey={item.screenshotKey}
      href={item.href}
    />
  );
}

export function PosterShelf({
  posters,
  style,
  fullBleed = false,
  horizontalPadding,
}: {
  posters: readonly ShelfPoster[];
  style?: ViewStyle;
  fullBleed?: boolean;
  horizontalPadding?: { left: number; right: number };
}) {
  const insets = useSafeAreaInsets();

  return (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      style={style}
      contentContainerStyle={[
        styles.content,
        horizontalPadding
          ? {
              paddingLeft: horizontalPadding.left,
              paddingRight: horizontalPadding.right,
            }
          : fullBleed
            ? {
                paddingLeft: insets.left + 16,
                paddingRight: insets.right + 16,
              }
            : null,
      ]}
      keyExtractor={keyExtractor}
      data={posters}
      renderItem={renderPoster}
    />
  );
}

const styles = StyleSheet.create({
  content: { alignItems: "flex-start", gap: 8 },
});
