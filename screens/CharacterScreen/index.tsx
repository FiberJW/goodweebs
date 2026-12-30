import { useQuery } from "@apollo/client";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { fbs } from "fbtee";
import React, { useEffect, useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DescriptionRenderer } from "yep/components/DescriptionRenderer";
import { EmptyState } from "yep/components/EmptyState";
import { FavoriteButton } from "yep/components/FavoriteButton";
import { PosterAndTitle } from "yep/components/PosterAndTitle";
import { graphql, readFragment } from "yep/graphql/tada";
import { useGetName } from "yep/graphql/viewer";
import { CharacterSkeleton } from "yep/screens/CharacterScreen/CharacterSkeleton";
import { darkTheme } from "yep/themes";

const CharacterData = graphql(`
  fragment CharacterData on Character {
    id
    isFavourite
    name {
      full
      native
    }
    image {
      large
      medium
    }
    description
  }
`);

const GetCharacter = graphql(
  `
    query GetCharacter($id: Int) {
      Character(id: $id) {
        ...CharacterData
      }
    }
  `,
  [CharacterData],
);

export default function Character() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const characterId = parseInt(id, 10);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(0);
  const effectiveWidth =
    containerWidth > 0 ? Math.min(windowWidth, containerWidth) : windowWidth;
  const contentWidth = Math.max(
    0,
    effectiveWidth - insets.left - insets.right - 32,
  );
  const isWide = contentWidth >= 640;
  const contentStyle = [
    styles.content,
    { marginLeft: insets.left + 16, width: contentWidth },
  ];

  const { loading, data, error } = useQuery(GetCharacter, {
    variables: { id: characterId },
    notifyOnNetworkStatusChange: true,
  });

  const getName = useGetName();

  const character = data?.Character
    ? readFragment(CharacterData, data.Character)
    : null;

  useEffect(() => {
    const name = getName(character?.name);
    if (name) {
      navigation.setOptions({ title: name });
    }
  }, [character, navigation, getName]);

  const useTwoColumns = isWide && Boolean(character?.description);
  const descriptionWidth = useTwoColumns
    ? Math.max(0, contentWidth - 128 - 24)
    : contentWidth;

  return (
    <ScrollView
      style={styles.scroll}
      contentInsetAdjustmentBehavior="automatic"
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
      showsVerticalScrollIndicator={false}
    >
      <View style={contentStyle}>
        {!data ? (
          loading ? (
            <CharacterSkeleton />
          ) : error ? (
            <EmptyState
              title={String(
                fbs(
                  "Could not find character",
                  "Character not found error title",
                ),
              )}
              description={`${String(
                fbs(
                  "We ran into an unexpected error loading the requested character:",
                  "Character not found error description prefix",
                ),
              )} ${error?.message}`}
            />
          ) : null
        ) : (
          <View style={useTwoColumns ? styles.wideRow : undefined}>
            <View
              style={
                useTwoColumns
                  ? styles.posterColumnWide
                  : styles.posterAndDescriptionContainer
              }
            >
              <PosterAndTitle
                size="details"
                uri={character?.image?.large ?? ""}
                style={useTwoColumns ? undefined : { marginRight: 16 }}
              >
                <View
                  style={{
                    flex: 1,
                    justifyContent: "flex-end",
                    alignItems: "flex-end",
                    padding: 8,
                  }}
                >
                  {character ? (
                    <FavoriteButton
                      target={{ characterId: character.id }}
                      isFavourite={Boolean(character.isFavourite)}
                    />
                  ) : null}
                </View>
              </PosterAndTitle>
            </View>
            {character?.description ? (
              <View
                style={
                  useTwoColumns
                    ? [styles.descriptionColumn, { width: descriptionWidth }]
                    : undefined
                }
              >
                <DescriptionRenderer
                  description={character.description}
                  contentWidth={descriptionWidth}
                />
              </View>
            ) : null}
          </View>
        )}
        {/* Bottom spacer instead of dynamic contentContainerStyle padding: works on
          Android (contentInset is iOS-only) and avoids react-doctor's dynamic-padding rule. */}
        <View
          style={{ height: Platform.OS === "ios" ? 16 : insets.bottom + 16 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingVertical: 16 },
  descriptionColumn: { flexShrink: 0, overflow: "hidden" },
  posterAndDescriptionContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  posterColumnWide: {
    marginBottom: 0,
  },
  scroll: { backgroundColor: darkTheme.background, flex: 1 },
  wideRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 24,
  },
});
