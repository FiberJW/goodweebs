import { Image } from "expo-image";
import { Stack, useRouter } from "expo-router";
import { fbs } from "fbtee";
import React from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { white } from "yep/colors";
import { EmptyState } from "yep/components/EmptyState";
import { Header } from "yep/components/Header";
import { PressableOpacity } from "yep/components/PressableOpacity";
import { TAB_HEADER_TITLE_STYLE } from "yep/components/TabStack";
import { useViewer } from "yep/graphql/viewer";
import { ProfileSkeleton } from "yep/screens/ProfileScreen/ProfileSkeleton";
import {
  UserProfile,
  useUserProfile,
} from "yep/screens/ProfileScreen/UserProfile";
import { logInWithAniList, useAccessToken } from "yep/session";
import { darkTheme } from "yep/themes";

export default function Profile() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { accessToken } = useAccessToken();
  const { viewer, error, refetch: refetchViewer } = useViewer();
  const profile = useUserProfile(viewer?.id);
  const settingsLabel = String(
    fbs("Settings", "Settings button accessibility label"),
  );

  const nonUserContent = !accessToken ? (
    <EmptyState
      title={String(fbs("Log in", "Profile empty state login title"))}
      description={String(
        fbs(
          "Start tracking your anime by using an AniList account!",
          "Profile empty state login description",
        ),
      )}
      cta={{
        label: String(
          fbs("Log in", "Profile empty state login call to action"),
        ),
        onPress: logInWithAniList,
      }}
    />
  ) : error && !viewer ? (
    <EmptyState
      title={String(fbs("Could not load profile", "Profile error title"))}
      description={error.message}
    />
  ) : !viewer ? (
    <ProfileSkeleton />
  ) : null;

  if (Platform.OS === "ios") {
    return (
      <>
        <Stack.Title style={TAB_HEADER_TITLE_STYLE}>
          {String(fbs("Profile", "Profile tab header label"))}
        </Stack.Title>
        <Stack.Toolbar placement="right">
          <Stack.Toolbar.Button
            icon="gearshape"
            accessibilityLabel={settingsLabel}
            onPress={() => router.push("/settings")}
          />
        </Stack.Toolbar>
        {viewer && accessToken ? (
          <UserProfile
            profile={{
              ...profile,
              refetch: (variables) => {
                void refetchViewer().catch(() => {});
                return profile.refetch(variables);
              },
            }}
          />
        ) : (
          <ScrollView
            contentInsetAdjustmentBehavior="automatic"
            style={styles.scroll}
            contentContainerStyle={styles.emptyContent}
          >
            <View
              style={[
                styles.emptyInner,
                {
                  paddingLeft: insets.left + 16,
                  paddingRight: insets.right + 16,
                },
              ]}
            >
              {nonUserContent}
            </View>
          </ScrollView>
        )}
      </>
    );
  }

  return (
    <SafeAreaView edges={["left", "right"]} style={styles.container}>
      <Header
        label={String(fbs("Profile", "Profile tab header label"))}
        rightSlot={
          <PressableOpacity
            onPress={() => router.push("/settings")}
            accessibilityRole="button"
            accessibilityLabel={settingsLabel}
          >
            <Image
              style={styles.settingsIcon}
              source={require("yep/assets/icons/navigation/settings-gear.png")}
            />
          </PressableOpacity>
        }
      />
      {viewer && accessToken ? (
        <UserProfile
          profile={{
            ...profile,
            refetch: (variables) => {
              void refetchViewer().catch(() => {});
              return profile.refetch(variables);
            },
          }}
        />
      ) : (
        <View style={styles.content}>{nonUserContent}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: darkTheme.navBackground, flex: 1 },
  content: { backgroundColor: darkTheme.background, flexGrow: 1, padding: 16 },
  emptyContent: { flexGrow: 1 },
  emptyInner: { flexGrow: 1, paddingVertical: 16 },
  scroll: { backgroundColor: darkTheme.background, flex: 1 },
  settingsIcon: { height: 24, tintColor: white, width: 24 },
});
