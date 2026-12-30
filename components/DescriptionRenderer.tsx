import { yellowDarkA } from "@radix-ui/colors";
import { fbs } from "fbtee";
import React from "react";
import { StyleSheet, View } from "react-native";
import RenderHtml from "react-native-render-html";
import showdown from "showdown";

import { fakeDescription } from "yep/screenshotMode";
import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";

import { Button } from "./Button";

type Props = {
  description: string;
  contentWidth?: number;
  screenshotKey?: string;
};

const markdownToHtmlConverter = new showdown.Converter();

export function DescriptionRenderer({
  description,
  contentWidth,
  screenshotKey,
}: Props) {
  const [measuredWidth, setMeasuredWidth] = React.useState(0);
  const resolvedWidth = contentWidth ?? measuredWidth;

  const displayDescription = fakeDescription(description, screenshotKey);
  const spoilerRegex = /~!(.*?)!~/gi;

  const hasSpoilers = spoilerRegex.test(displayDescription);

  const [showSpoilers, setShowSpoilers] = React.useState(false);

  const html = markdownToHtmlConverter
    .makeHtml(displayDescription)
    .replace(/<p>~!/g, "~!")
    .replace(/!~<\/p>/g, "!~")
    .replace(
      spoilerRegex,
      showSpoilers
        ? `<p><strong style="color:${yellowDarkA.yellowA9}">${String(
            fbs("Spoiler:", "Spoiler prefix label"),
          )}</strong> $1</p>`
        : "",
    );

  return (
    <View
      style={[
        styles.container,
        resolvedWidth > 0 ? { width: resolvedWidth } : null,
      ]}
      onLayout={
        contentWidth === undefined
          ? (event) => setMeasuredWidth(event.nativeEvent.layout.width)
          : undefined
      }
    >
      {hasSpoilers && !showSpoilers ? (
        <Button
          label={String(fbs("Show spoilers", "Show spoilers button label"))}
          onPress={() => setShowSpoilers(true)}
          style={{ marginBottom: 8 }}
        />
      ) : null}
      {resolvedWidth > 0 ? (
        <RenderHtml
          key={Math.round(resolvedWidth)}
          source={{
            html,
          }}
          tagsStyles={tagsStyles}
          contentWidth={resolvedWidth}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    maxWidth: "100%",
  },
});

const tagsStyles = {
  p: {
    color: darkTheme.text,
    fontFamily: Manrope.regular,
    fontSize: 16,
  },
  i: {
    color: darkTheme.text,
    fontFamily: Manrope.regular,
    fontSize: 16,
  },
};
