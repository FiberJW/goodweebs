import { ImageBackground } from "expo-image";
import { useRouter, type Href } from "expo-router";
import React, { ReactNode } from "react";
import {
  StyleSheet,
  useWindowDimensions,
  ViewStyle,
  Text,
  View,
} from "react-native";

import { PressableOpacity } from "yep/components/PressableOpacity";
import {
  fakeCharacterUri,
  fakePosterUri,
  SCREENSHOT_BLUR_RADIUS,
} from "yep/screenshotMode";
import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";

type Props = {
  size: "small" | "tiny" | "large" | "profile" | "details";
  width?: number;
  borderRadius?: number;
  posterStyle?: ViewStyle;
  uri: string;
  title?: string;
  kind?: "media" | "character";
  screenshotKey?: string;
  style?: ViewStyle;
  children?: ReactNode;
  href?: Href;
};

type PosterSize = Props["size"];

const POSTER_WIDTHS: Record<Exclude<PosterSize, "large">, number> = {
  details: 128,
  profile: 89.6,
  small: 56,
  tiny: 48,
};

export function usePosterSize(size: PosterSize, measuredWidth?: number) {
  const { width: windowWidth } = useWindowDimensions();
  const width =
    measuredWidth ??
    (size === "large"
      ? Math.min(160, (windowWidth - 64) / 3)
      : POSTER_WIDTHS[size]);
  return { width, height: Math.round(width * 1.4285714286) };
}

export function PosterAndTitle({ href, ...props }: Props) {
  const router = useRouter();
  if (!href) return <Poster {...props} />;
  return (
    <PressableOpacity
      accessibilityRole="link"
      accessibilityLabel={props.title}
      onPress={() => router.push(href)}
    >
      <Poster {...props} />
    </PressableOpacity>
  );
}

function Poster({
  size,
  width,
  borderRadius,
  posterStyle,
  uri,
  title,
  kind = "media",
  screenshotKey,
  style,
  children,
}: Omit<Props, "href">) {
  const { width: posterWidth, height: posterHeight } = usePosterSize(
    size,
    width,
  );
  const resolvedUri =
    kind === "character"
      ? fakeCharacterUri(uri, screenshotKey ?? title)
      : fakePosterUri(uri, screenshotKey ?? title);

  return (
    <View style={[styles.container, style]}>
      <ImageBackground
        blurRadius={SCREENSHOT_BLUR_RADIUS}
        contentFit="cover"
        // Ties the rendered bitmap to the uri in recycled list rows (anime
        // list, discover grid): without it a recycled row shows the previous
        // poster until the new one decodes — visible wrong-cover flicker
        // during fast scrolls.
        recyclingKey={resolvedUri}
        style={[
          styles.poster,
          { width: posterWidth, height: posterHeight },
          borderRadius !== undefined ? { borderRadius } : null,
          posterStyle,
        ]}
        source={{ uri: resolvedUri }}
      >
        {children}
      </ImageBackground>
      {title ? (
        <Text
          numberOfLines={2}
          style={[
            styles.title,
            {
              maxWidth: posterWidth,
            },
          ]}
        >
          {title}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  poster: {
    backgroundColor: darkTheme.listItemBackground,
    borderRadius: 8,
    overflow: "hidden",
  },
  title: {
    color: darkTheme.text,
    fontFamily: Manrope.regular,
    fontSize: 12.8,
    marginTop: 8,
    textAlign: "center",
  },
});
