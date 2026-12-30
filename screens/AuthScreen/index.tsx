import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { fbs } from "fbtee";
import React from "react";
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { aniListBlue } from "yep/colors";
import { Button } from "yep/components/Button";
import { continueAsGuest, logInWithAniList } from "yep/session";
import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";

export default function AuthScreen() {
  const router = useRouter();

  return (
    <ScrollView
      style={styles.scroll}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.scrollContent}
      alwaysBounceVertical={false}
      showsVerticalScrollIndicator={false}
    >
      <SafeAreaView
        edges={["top", "bottom", "left", "right"]}
        style={styles.safeContainer}
      >
        <View style={styles.brandingGroup}>
          <Image
            style={styles.logo}
            source={require("yep/assets/launch/logo-wrapped-dark.png")}
          />
          <Text style={styles.tagline}>
            {String(
              fbs(
                "An anime tracking app powered by AniList and Expo.",
                "Auth screen tagline",
              ),
            )}
          </Text>
        </View>
        <View style={styles.buttonGroup}>
          <Button
            color={aniListBlue}
            label={String(
              fbs("Log in with AniList", "Auth screen login button label"),
            )}
            onPress={logInWithAniList}
          />

          <Button
            label={String(
              fbs(
                "Continue without logging in",
                "Auth screen continue without login button label",
              ),
            )}
            onPress={async () => {
              Alert.alert(
                "",
                String(
                  fbs(
                    "Without an account, you will not be able to keep track of anime or manga, but you can still browse through Discover to explore new series. You can log in or register at any time to begin tracking series to your lists.",
                    "Auth screen continue without login warning",
                  ),
                ),
                [
                  {
                    text: String(
                      fbs("Cancel", "Auth screen continue warning cancel"),
                    ),
                  },
                  {
                    onPress: () => {
                      continueAsGuest();
                      router.replace("/(tabs)/discover");
                    },
                    text: String(
                      fbs("OK", "Auth screen continue warning confirm button"),
                    ),
                  },
                ],
              );
            }}
          />
        </View>
      </SafeAreaView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  brandingGroup: { alignItems: "center", gap: 16 },
  buttonGroup: {
    alignSelf: "center",
    gap: 16,
    maxWidth: 400,
    width: "100%",
  },
  logo: {
    height: 159.24,
    width: 256,
  },
  safeContainer: {
    alignItems: "center",
    flexGrow: 1,
    gap: 32,
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  scroll: {
    backgroundColor: darkTheme.background,
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  tagline: {
    color: darkTheme.text,
    fontFamily: Manrope.regular,
    fontSize: 16,
    maxWidth: 300,
    textAlign: "center",
  },
});
