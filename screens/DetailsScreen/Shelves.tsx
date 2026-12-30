import { fbs } from "fbtee";
import groupBy from "lodash/groupBy";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { PosterShelf } from "yep/components/PosterShelf";
import type { MediaRelation } from "yep/graphql/enums";
import { graphql, readFragment, type FragmentOf } from "yep/graphql/tada";
import { useGetName, useGetTitle } from "yep/graphql/viewer";
import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";
import { getReadableMediaRelation } from "yep/utils";

export const CharacterListItemData = graphql(`
  fragment CharacterListItemData on Character {
    id
    name {
      full
      native
    }
    image {
      large
    }
  }
`);

export const AnimeRelationFragment = graphql(`
  fragment AnimeRelationFragment on Media {
    id
    title {
      romaji
      native
      english
    }
    coverImage {
      large
    }
  }
`);

export function CharacterShelf({
  characters,
  horizontalPadding,
}: {
  characters: readonly FragmentOf<typeof CharacterListItemData>[];
  horizontalPadding?: { left: number; right: number };
}) {
  const getName = useGetName();
  const insets = useSafeAreaInsets();
  const paddingLeft = horizontalPadding?.left ?? insets.left + 16;
  const paddingRight = horizontalPadding?.right ?? insets.right + 16;
  const posters = characters.flatMap((masked) => {
    const character = readFragment(CharacterListItemData, masked);
    return character.image?.large
      ? [
          {
            id: character.id,
            uri: character.image.large,
            title: getName(character.name) ?? "",
            kind: "character" as const,
            screenshotKey: character.name?.full ?? character.name?.native ?? undefined,
            href: `/character/${character.id}` as const,
            size: "large" as const,
          },
        ]
      : [];
  });

  return (
    <>
      <View
        style={{
          paddingLeft,
          paddingRight,
        }}
      >
        <Text style={styles.header}>
          {String(fbs("Characters", "Characters section title"))}
        </Text>
      </View>
      <PosterShelf
        posters={posters}
        style={styles.shelf}
        fullBleed
        horizontalPadding={horizontalPadding}
      />
    </>
  );
}

export function RelationShelves({
  relations,
  horizontalPadding,
}: {
  relations: readonly {
    relationType: MediaRelation;
    node: FragmentOf<typeof AnimeRelationFragment>;
  }[];
  horizontalPadding?: { left: number; right: number };
}) {
  const getTitle = useGetTitle();
  const insets = useSafeAreaInsets();
  const paddingLeft = horizontalPadding?.left ?? insets.left + 16;
  const paddingRight = horizontalPadding?.right ?? insets.right + 16;
  const posters = relations.flatMap(({ relationType, node }) => {
    const media = readFragment(AnimeRelationFragment, node);
    return media.coverImage?.large
      ? [
          {
            relationType,
            id: media.id,
            uri: media.coverImage.large,
            title: getTitle(media.title),
            screenshotKey:
              media.title?.english ?? media.title?.romaji ?? String(media.id),
            href: `/details/${media.id}` as const,
            size: "large" as const,
          },
        ]
      : [];
  });

  return (
    <>
      {Object.entries(groupBy(posters, (poster) => poster.relationType)).map(
        ([relationType, group]) => (
          <React.Fragment key={relationType}>
            <View
              style={{
                paddingLeft,
                paddingRight,
              }}
            >
              <Text style={styles.header}>
                {getReadableMediaRelation(relationType as MediaRelation)}
              </Text>
            </View>
            <PosterShelf
              posters={group}
              style={styles.shelf}
              fullBleed
              horizontalPadding={horizontalPadding}
            />
          </React.Fragment>
        ),
      )}
    </>
  );
}

const styles = StyleSheet.create({
  header: {
    color: darkTheme.text,
    fontFamily: Manrope.semiBold,
    fontSize: 16,
    marginBottom: 8,
  },
  shelf: { marginBottom: 16, width: "100%" },
});
