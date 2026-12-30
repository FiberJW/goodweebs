import { Stack } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";
import { isLiquidGlass } from "yep/utils";

export const TAB_HEADER_TITLE_STYLE = {
  fontFamily: Manrope.extraBold,
  fontSize: 25,
  color: darkTheme.text,
} as const;

// On iOS, each tab hosts a native Stack header so iOS 27 moves titles, search,
// and toolbar items into the vertical rail on iPhone Duo and back to horizontal
// bars in open portrait. Android keeps the in-screen Header component.
export function TabStack() {
  if (Platform.OS !== "ios") {
    return (
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: darkTheme.background },
        }}
      />
    );
  }

  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerTransparent: isLiquidGlass,
        headerStyle: isLiquidGlass
          ? undefined
          : { backgroundColor: darkTheme.navBackground },
        headerShadowVisible: false,
        headerTintColor: darkTheme.text,
        headerTitleStyle: TAB_HEADER_TITLE_STYLE,
        contentStyle: { backgroundColor: darkTheme.background },
      }}
    />
  );
}
