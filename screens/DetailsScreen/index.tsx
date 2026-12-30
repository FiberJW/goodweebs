import { NetworkStatus, useQuery } from "@apollo/client";
import { useActionSheet } from "@expo/react-native-action-sheet";
import { useHinge } from "expo-hinge";
import { Image } from "expo-image";
import { useLocalSearchParams, useNavigation } from "expo-router";
import { useHeaderHeight } from "expo-router/react-navigation";
import { fbs } from "fbtee";
import React, { ReactNode, useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "yep/components/Button";
import { DescriptionRenderer } from "yep/components/DescriptionRenderer";
import { EmptyState } from "yep/components/EmptyState";
import { FavoriteButton } from "yep/components/FavoriteButton";
import { PosterAndTitle } from "yep/components/PosterAndTitle";
import { PressableOpacity } from "yep/components/PressableOpacity";
import type { MediaListStatus } from "yep/graphql/enums";
import {
  LIST_STATUSES,
  useEntryCounter,
  useRemoveFromList,
  useSetListStatus,
} from "yep/graphql/mediaListEntry";
import { graphql, readFragment } from "yep/graphql/tada";
import type { ResultOf } from "yep/graphql/tada";
import { useGetTitle, useViewer } from "yep/graphql/viewer";
import { useLocaleContext } from "yep/i18n/LocaleContext";
import { ScoreFormatConfig, formatScore } from "yep/score";
import { DetailsSkeleton } from "yep/screens/DetailsScreen/DetailsSkeleton";
import { DetailsSplitPane } from "yep/screens/DetailsScreen/DetailsSplitPane";
import {
  ExternalLinksSection,
  MediaExternalLinkData,
} from "yep/screens/DetailsScreen/ExternalLink";
import {
  AnimeRelationFragment,
  CharacterListItemData,
  CharacterShelf,
  RelationShelves,
} from "yep/screens/DetailsScreen/Shelves";
import { Stepper } from "yep/screens/DetailsScreen/Stepper";
import { Trailer, MediaTrailerData } from "yep/screens/DetailsScreen/Trailer";
import { getDetailsLayout } from "yep/screens/DetailsScreen/layout";
import { fakeStudio } from "yep/screenshotMode";
import { Settings, usePersistedState } from "yep/storage";
import { darkTheme } from "yep/themes";
import { Manrope } from "yep/typefaces";
import {
  getDateText,
  getMaxProgress,
  getMediaListStatusLabel,
  getMediaStatusLabel,
  getNextEpisodeText,
  isLiquidGlass,
  notEmpty,
} from "yep/utils";

const AnimeFragment = graphql(
  `
    fragment AnimeFragment on Media {
      id
      type
      title {
        romaji
        native
        english
      }
      startDate {
        year
        month
        day
      }
      endDate {
        year
        month
        day
      }
      status
      genres
      episodes
      chapters
      volumes
      description
      isFavourite
      studios(isMain: true) {
        nodes {
          id
          name
        }
      }
      averageScore
      coverImage {
        large
        medium
      }
      trailer {
        ...MediaTrailerData
      }
      externalLinks {
        ...MediaExternalLinkData
      }
      nextAiringEpisode {
        id
        airingAt
        episode
      }
      mediaListEntry {
        id
        progress
        progressVolumes
        status
        score
      }
      relations {
        edges {
          id
          relationType
          node {
            ...AnimeRelationFragment
          }
        }
      }
      characters {
        nodes {
          ...CharacterListItemData
        }
      }
    }
  `,
  [
    MediaTrailerData,
    MediaExternalLinkData,
    AnimeRelationFragment,
    CharacterListItemData,
  ],
);

const GetAnime = graphql(
  `
    query GetAnime($id: Int) {
      Media(id: $id) {
        ...AnimeFragment
      }
    }
  `,
  [AnimeFragment],
);

type InfoProps = { label: string; value: ReactNode };
type DetailsMedia = NonNullable<ResultOf<typeof AnimeFragment>>;

function genreKeyExtractor(genre: string) {
  return genre;
}

function renderGenrePill({ item }: { item: string }) {
  return (
    <View style={styles.genrePill}>
      <Text style={styles.genrePillText} numberOfLines={1}>
        {item}
      </Text>
    </View>
  );
}

function Info({ label, value }: InfoProps) {
  return (
    <View style={styles.infoContainer}>
      <Text style={styles.infoLabel} numberOfLines={1}>
        {label}
      </Text>
      {typeof value === "string" ? (
        <Text style={styles.infoValue} numberOfLines={2}>
          {value}
        </Text>
      ) : (
        value
      )}
    </View>
  );
}

function getMediaScreenshotKey(media: DetailsMedia): string {
  return media.title?.english ?? media.title?.romaji ?? String(media.id);
}

function PosterInfoSection({
  media,
  showScore,
  revealScore,
}: {
  media: DetailsMedia;
  showScore: boolean;
  revealScore: () => void;
}) {
  const { locale } = useLocaleContext();
  const mediaKey =
    media.title?.english ?? media.title?.romaji ?? String(media.id);
  const studio = fakeStudio(media.studios?.nodes?.[0]?.name, mediaKey);
  const startDate = getDateText(media.startDate, undefined, locale);
  const endDate = getDateText(media.endDate, undefined, locale);

  return (
    <View style={styles.posterAndInfoContainer}>
      <PosterAndTitle
        size="details"
        uri={media.coverImage?.large ?? ""}
        screenshotKey={mediaKey}
        style={{ marginRight: 16 }}
      >
        <View style={styles.posterActionOverlay}>
          <FavoriteButton
            target={
              media.type === "MANGA"
                ? { mangaId: media.id }
                : { animeId: media.id }
            }
            isFavourite={Boolean(media.isFavourite)}
          />
        </View>
      </PosterAndTitle>
      <View style={styles.infoTable}>
        <View style={styles.infoRow}>
          {media.type === "MANGA" ? (
            media.chapters ? (
              <Info
                label={String(fbs("Chapters", "Manga details chapters label"))}
                value={`${media.chapters}`}
              />
            ) : null
          ) : media.episodes ? (
            <Info
              label={String(fbs("Episodes", "Anime details episodes label"))}
              value={`${media.episodes}`}
            />
          ) : null}
          <Info
            label={String(fbs("Genre", "Anime details genre label"))}
            value={media.genres?.join(", ") ?? ""}
          />
        </View>
        <View style={styles.infoRow}>
          {media.averageScore ? (
            <PressableOpacity
              useDisabledOpacity={false}
              style={styles.averageScoreToggle}
              disabled={showScore}
              onPress={revealScore}
            >
              <Info
                label={String(
                  fbs("Average score", "Anime details average score label"),
                )}
                value={
                  <View style={styles.scoreValueSlot}>
                    <Text
                      accessibilityElementsHidden
                      importantForAccessibility="no-hide-descendants"
                      numberOfLines={1}
                      style={[styles.infoValue, styles.scoreSlotSpacer]}
                    >
                      {`${(media.averageScore ?? 0) / 10} / 10`}
                    </Text>
                    <View style={styles.scoreSlotContent}>
                      {showScore ? (
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                          style={styles.infoValue}
                        >
                          {`${(media.averageScore ?? 0) / 10} / 10`}
                        </Text>
                      ) : (
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                          style={[
                            styles.infoValue,
                            { textDecorationLine: "underline" },
                          ]}
                        >
                          {String(
                            fbs(
                              "Tap to show",
                              "Anime details average score hidden prompt",
                            ),
                          )}
                        </Text>
                      )}
                    </View>
                  </View>
                }
              />
            </PressableOpacity>
          ) : null}
          <Info
            label={String(fbs("Status", "Anime details status label"))}
            value={media.status ? getMediaStatusLabel(media.status) : ""}
          />
        </View>
        <View style={styles.infoRow}>
          {studio ? (
            <Info
              label={String(fbs("Studio", "Anime details studio label"))}
              value={studio}
            />
          ) : null}
          {media.status === "RELEASING" && media.nextAiringEpisode?.airingAt ? (
            <Info
              label={String(
                fbs("Next episode", "Anime details next episode label"),
              )}
              value={getNextEpisodeText(media.nextAiringEpisode, locale)}
            />
          ) : null}
          {media.status === "NOT_YET_RELEASED" && startDate ? (
            <Info
              label={String(
                fbs("Start date", "Anime details start date label"),
              )}
              value={startDate}
            />
          ) : null}

          {(media.status === "FINISHED" || media.status === "CANCELLED") &&
          endDate ? (
            <Info
              label={String(fbs("End date", "Anime details end date label"))}
              value={endDate}
            />
          ) : null}
        </View>
      </View>
    </View>
  );
}

function HeroDetailsPane({
  media,
  showScore,
  revealScore,
  posterWidth,
  horizontalPadding,
}: {
  media: DetailsMedia;
  showScore: boolean;
  revealScore: () => void;
  posterWidth: number;
  horizontalPadding: { left: number; right: number };
}) {
  const { locale } = useLocaleContext();
  const panePaddingStyle = {
    paddingLeft: horizontalPadding.left,
    paddingRight: horizontalPadding.right,
  };
  const mediaKey =
    media.title?.english ?? media.title?.romaji ?? String(media.id);
  const studio = fakeStudio(media.studios?.nodes?.[0]?.name, mediaKey);
  const startDate = getDateText(media.startDate, undefined, locale);
  const endDate = getDateText(media.endDate, undefined, locale);
  const countLabel =
    media.type === "MANGA"
      ? media.chapters
        ? String(fbs("Chapters", "Manga details chapters label"))
        : null
      : media.episodes
        ? String(fbs("Episodes", "Anime details episodes label"))
        : null;
  const countValue =
    media.type === "MANGA"
      ? media.chapters
        ? `${media.chapters}`
        : null
      : media.episodes
        ? `${media.episodes}`
        : null;
  const scheduleMeta =
    media.status === "RELEASING" && media.nextAiringEpisode?.airingAt
      ? {
          label: String(
            fbs("Next episode", "Anime details next episode label"),
          ),
          value: getNextEpisodeText(media.nextAiringEpisode, locale),
        }
      : media.status === "NOT_YET_RELEASED" && startDate
        ? {
            label: String(fbs("Start date", "Anime details start date label")),
            value: startDate,
          }
        : (media.status === "FINISHED" || media.status === "CANCELLED") &&
            endDate
          ? {
              label: String(fbs("End date", "Anime details end date label")),
              value: endDate,
            }
          : null;
  const genres = media.genres?.filter(notEmpty) ?? [];
  const isTracked = Boolean(media.mediaListEntry);

  return (
    <>
      <View
        style={[
          styles.heroTopRow,
          panePaddingStyle,
          isTracked && styles.heroSectionCompact,
        ]}
      >
        <PosterAndTitle
          size="details"
          width={posterWidth}
          borderRadius={14}
          posterStyle={styles.heroPosterFrame}
          uri={media.coverImage?.large ?? ""}
          screenshotKey={mediaKey}
        />
        <View style={styles.heroMetaColumn}>
          <View style={styles.heroStatRow}>
            {countLabel && countValue ? (
              <View style={styles.metaCard}>
                <Text style={styles.metaCardLabel} numberOfLines={1}>
                  {countLabel}
                </Text>
                <Text style={styles.metaCardStatValue} numberOfLines={1}>
                  {countValue}
                </Text>
              </View>
            ) : null}
            <View style={styles.metaCard}>
              <Text style={styles.metaCardLabel} numberOfLines={1}>
                {String(fbs("Status", "Anime details status label"))}
              </Text>
              <Text style={styles.metaCardValue} numberOfLines={2}>
                {media.status ? getMediaStatusLabel(media.status) : ""}
              </Text>
            </View>
          </View>
          {media.averageScore ? (
            <PressableOpacity
              useDisabledOpacity={false}
              borderRadius={14}
              style={styles.metaCardFull}
              disabled={showScore}
              onPress={revealScore}
            >
              <Text style={styles.metaCardLabel} numberOfLines={1}>
                {String(
                  fbs("Average score", "Anime details average score label"),
                )}
              </Text>
              <View style={styles.scoreValueSlot}>
                <View
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                  pointerEvents="none"
                  style={[styles.scoreRow, styles.scoreSlotSpacer]}
                >
                  <Text style={styles.metaCardStatValue} numberOfLines={1}>
                    {`${(media.averageScore ?? 0) / 10} / 10`}
                  </Text>
                </View>
                <View style={styles.scoreSlotContent}>
                  {showScore ? (
                    <View style={styles.scoreRow}>
                      <Image
                        style={styles.scoreStar}
                        source={require("yep/assets/icons/star.png")}
                      />
                      <Text style={styles.metaCardStatValue} numberOfLines={1}>
                        {`${(media.averageScore ?? 0) / 10} / 10`}
                      </Text>
                    </View>
                  ) : (
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.metaCardValue,
                        { textDecorationLine: "underline" },
                      ]}
                    >
                      {String(
                        fbs(
                          "Tap to show",
                          "Anime details average score hidden prompt",
                        ),
                      )}
                    </Text>
                  )}
                </View>
              </View>
            </PressableOpacity>
          ) : null}
          {studio || scheduleMeta ? (
            <View style={styles.metaCardFull}>
              {studio ? (
                <View>
                  <Text style={styles.metaCardLabel} numberOfLines={1}>
                    {String(fbs("Studio", "Anime details studio label"))}
                  </Text>
                  <Text style={styles.metaCardValue} numberOfLines={2}>
                    {studio}
                  </Text>
                </View>
              ) : null}
              {studio && scheduleMeta ? (
                <View style={styles.metaCardDivider} />
              ) : null}
              {scheduleMeta ? (
                <View>
                  <Text style={styles.metaCardLabel} numberOfLines={1}>
                    {scheduleMeta.label}
                  </Text>
                  <Text style={styles.metaCardValue} numberOfLines={2}>
                    {scheduleMeta.value}
                  </Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>
      {genres.length > 0 ? (
        <FlatList
          horizontal
          nestedScrollEnabled
          directionalLockEnabled
          alwaysBounceHorizontal={false}
          showsHorizontalScrollIndicator={false}
          style={[
            styles.genrePillsScroll,
            isTracked && styles.heroSectionCompact,
          ]}
          contentContainerStyle={[styles.genrePillsContent, panePaddingStyle]}
          data={genres}
          keyExtractor={genreKeyExtractor}
          renderItem={renderGenrePill}
        />
      ) : null}
      <View
        style={[
          styles.heroActionsRow,
          panePaddingStyle,
          isTracked && styles.heroSectionCompact,
        ]}
      >
        <MediaListStatusButton media={media} variant="hero" />
        <FavoriteButton
          target={
            media.type === "MANGA"
              ? { mangaId: media.id }
              : { animeId: media.id }
          }
          isFavourite={Boolean(media.isFavourite)}
          borderRadius={24}
        />
      </View>
      {media.mediaListEntry ? (
        <View style={panePaddingStyle}>
          <View style={styles.trackingCard}>
            <MediaTrackingControls
              media={media}
              entry={media.mediaListEntry}
              compact
            />
          </View>
        </View>
      ) : null}
    </>
  );
}

function MediaListStatusButton({
  media,
  variant = "default",
}: {
  media: DetailsMedia;
  variant?: "default" | "hero";
}) {
  const { showActionSheetWithOptions } = useActionSheet();
  const [loadingStatus, setLoadingStatus] = useState(false);
  const setListStatus = useSetListStatus(media);
  const removeFromList = useRemoveFromList(media.id);
  const entry = media.mediaListEntry;

  async function run(action: () => Promise<unknown>) {
    setLoadingStatus(true);
    try {
      await action();
    } catch (error) {
      console.error(error);
    }
    setLoadingStatus(false);
  }

  function openStatusSheet() {
    const options = LIST_STATUSES.map(
      (status) =>
        `${entry?.status === status ? "✔ " : ""}${getMediaListStatusLabel(status, media.type)}`,
    );
    if (entry) {
      options.push(
        String(
          fbs(
            "Remove from list",
            "Anime details remove from list action sheet option",
          ),
        ),
      );
    }
    options.push(
      String(fbs("Cancel", "Anime details cancel action sheet option")),
    );
    const cancelButtonIndex = options.length - 1;
    const destructiveButtonIndex = entry ? options.length - 2 : undefined;

    showActionSheetWithOptions(
      {
        options,
        destructiveButtonIndex,
        cancelButtonIndex,
        destructiveColor: darkTheme.accent,
      },
      (buttonIndex) => {
        if (buttonIndex === undefined || buttonIndex === cancelButtonIndex) {
          return;
        }
        if (entry && buttonIndex === destructiveButtonIndex) {
          run(() => removeFromList(entry.id));
          return;
        }
        const status: MediaListStatus | undefined = LIST_STATUSES[buttonIndex];
        if (status) run(() => setListStatus(status));
      },
    );
  }

  const isHero = variant === "hero";

  return (
    <View style={isHero ? styles.heroButtonSlot : styles.buttonsRow}>
      <Button
        size={isHero ? "normal" : "small"}
        containerStyle={{ flex: 1 }}
        style={isHero ? styles.heroStatusButton : undefined}
        loading={loadingStatus}
        label={
          entry?.status
            ? getMediaListStatusLabel(entry.status, media.type)
            : String(fbs("Add to list", "Anime details add to list button"))
        }
        onPress={openStatusSheet}
      />
    </View>
  );
}

function MediaTrackingControls({
  media,
  entry,
  compact = false,
}: {
  media: DetailsMedia;
  entry: NonNullable<DetailsMedia["mediaListEntry"]>;
  compact?: boolean;
}) {
  const { scoreFormat } = useViewer();
  const { max: maxScore, step: scoreStep } = ScoreFormatConfig[scoreFormat];
  const progressTotal =
    media.type === "MANGA" ? media.chapters : media.episodes;
  const score = useEntryCounter({
    entryId: entry.id,
    field: "score",
    value: entry.score ?? 0,
    max: maxScore,
    step: scoreStep,
  });
  const progress = useEntryCounter({
    entryId: entry.id,
    field: "progress",
    value: entry.progress ?? 0,
    max: getMaxProgress(media),
  });
  const volumes = useEntryCounter({
    entryId: entry.id,
    field: "progressVolumes",
    value: entry.progressVolumes ?? 0,
    max: media.volumes,
  });

  return (
    <>
      <Stepper
        compact={compact}
        label={String(fbs("Score", "Anime details score stepper label"))}
        icon={
          <Image
            style={styles.stepperIcon}
            source={require("yep/assets/icons/star.png")}
          />
        }
        counter={score}
        formatValue={(value) => formatScore(value, scoreFormat)}
      />
      {compact ? <View style={styles.trackingDivider} /> : null}
      <Stepper
        compact={compact}
        icon={
          <Image
            style={styles.stepperIcon}
            source={require("yep/assets/icons/progress.png")}
          />
        }
        label={
          media.type === "MANGA"
            ? String(fbs("Chapters", "Manga details chapters stepper label"))
            : String(fbs("Progress", "Anime details progress stepper label"))
        }
        counter={progress}
        formatValue={
          compact && progressTotal
            ? (value) => `${value}/${progressTotal}`
            : undefined
        }
      />
      {media.type === "MANGA" ? (
        <>
          {compact ? <View style={styles.trackingDivider} /> : null}
          <Stepper
            compact={compact}
            icon={
              <Image
                style={[styles.stepperIcon, { tintColor: darkTheme.text }]}
                source={require("yep/assets/icons/navigation/book.png")}
              />
            }
            label={String(fbs("Volumes", "Manga details volumes stepper label"))}
            counter={volumes}
            formatValue={
              compact && media.volumes
                ? (value) => `${value}/${media.volumes}`
                : undefined
            }
          />
        </>
      ) : null}
    </>
  );
}

export default function Details() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const mediaId = parseInt(id, 10);
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [hideScores] = usePersistedState(Settings.hideScores);
  const [persistScoreVisibility] = usePersistedState(
    Settings.persistScoreVisibility,
  );
  const [scoreRevealed, setScoreRevealed] = usePersistedState(
    Settings.scoreRevealed,
    { id: String(mediaId), persist: persistScoreVisibility },
  );

  const getTitle = useGetTitle();
  const headerHeight = useHeaderHeight();
  const hinge = useHinge();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const [containerWidth, setContainerWidth] = useState(0);
  const [measuredLeftPaneWidth, setMeasuredLeftPaneWidth] = useState(0);
  const [measuredRightPaneWidth, setMeasuredRightPaneWidth] = useState(0);
  const effectiveWidth =
    containerWidth > 0 ? Math.min(windowWidth, containerWidth) : windowWidth;

  const { loading, data, refetch, error, networkStatus } = useQuery(GetAnime, {
    variables: { id: mediaId },
    notifyOnNetworkStatusChange: true,
  });
  const isRefetching = networkStatus === NetworkStatus.refetch;
  const media = data?.Media ? readFragment(AnimeFragment, data.Media) : null;
  const characters = media?.characters?.nodes?.filter(notEmpty) ?? [];
  const relations = (media?.relations?.edges ?? []).flatMap((edge) =>
    edge?.relationType && edge.node
      ? [{ relationType: edge.relationType, node: edge.node }]
      : [],
  );
  const externalLinks = media?.externalLinks?.filter(notEmpty) ?? [];
  const hasSecondaryContent = Boolean(
    media?.description ||
    media?.trailer ||
    characters.length > 0 ||
    relations.length > 0 ||
    externalLinks.length > 0,
  );
  const layout = getDetailsLayout({
    width: effectiveWidth,
    height: windowHeight,
    insets,
    hasSecondaryContent,
    isPartiallyOpen: hinge?.status === "partiallyOpen",
  });
  const sectionStyle = {
    marginLeft: insets.left + 16,
    width: layout.contentWidth,
  };
  const twoPaneTopSpacerHeight = (isLiquidGlass ? headerHeight : 0) + 16;
  const twoPaneRightPadding = {
    left: layout.rightPadStart,
    right: layout.rightPadEnd,
  };
  const activeLeftPaneWidth =
    measuredLeftPaneWidth > 0 ? measuredLeftPaneWidth : layout.leftPaneWidth;
  const activeLeftInnerWidth = Math.max(
    0,
    activeLeftPaneWidth - layout.leftPadStart - layout.leftPadEnd,
  );
  const hasThreeSteppers = Boolean(
    media?.mediaListEntry && media.type === "MANGA",
  );
  const heroPosterWidth = hasThreeSteppers
    ? Math.max(148, Math.min(182, Math.round(activeLeftInnerWidth * 0.42)))
    : Math.max(148, Math.min(216, Math.round(activeLeftInnerWidth * 0.47)));
  const activeRightInnerWidth =
    measuredRightPaneWidth > 0
      ? Math.max(
          0,
          measuredRightPaneWidth - layout.rightPadStart - layout.rightPadEnd,
        )
      : layout.rightInnerWidth;

  useEffect(() => {
    if (media) {
      navigation.setOptions({
        title: getTitle(media.title) ?? "",
      });
    }
  }, [media, navigation, getTitle]);

  return (
    <View
      style={styles.root}
      onLayout={(event) => setContainerWidth(event.nativeEvent.layout.width)}
    >
      {media && layout.useTwoPane ? (
        <DetailsSplitPane
          layout={layout}
          // eslint-disable-next-line react-doctor/jsx-no-jsx-as-prop -- DetailsSplitPane accepts primary/secondary slot elements; React Compiler memoizes them
          primary={
            <ScrollView
              style={styles.paneScroll}
              contentInsetAdjustmentBehavior="never"
              alwaysBounceVertical={false}
              onLayout={(event) =>
                setMeasuredLeftPaneWidth(event.nativeEvent.layout.width)
              }
              showsVerticalScrollIndicator={false}
            >
              <View style={{ height: twoPaneTopSpacerHeight }} />
              <HeroDetailsPane
                media={media}
                showScore={!hideScores || scoreRevealed}
                revealScore={() => setScoreRevealed(true)}
                posterWidth={heroPosterWidth}
                horizontalPadding={{
                  left: layout.leftPadStart,
                  right: layout.leftPadEnd,
                }}
              />
              <View style={{ height: insets.bottom + 16 }} />
            </ScrollView>
          }
          // eslint-disable-next-line react-doctor/jsx-no-jsx-as-prop -- DetailsSplitPane accepts primary/secondary slot elements; React Compiler memoizes them
          secondary={
            <ScrollView
              style={styles.paneScroll}
              contentInsetAdjustmentBehavior="never"
              onLayout={(event) =>
                setMeasuredRightPaneWidth(event.nativeEvent.layout.width)
              }
              showsVerticalScrollIndicator={false}
              // eslint-disable-next-line react-doctor/jsx-no-jsx-as-prop -- RefreshControl must be a live element; React Compiler memoizes it
              refreshControl={
                <RefreshControl
                  refreshing={isRefetching}
                  onRefresh={() => {
                    refetch().catch(() => {});
                  }}
                  tintColor={darkTheme.text}
                  titleColor={darkTheme.text}
                />
              }
            >
              <View style={{ height: twoPaneTopSpacerHeight }} />
              <View
                style={{
                  paddingLeft: layout.rightPadStart,
                  paddingRight: layout.rightPadEnd,
                }}
              >
                {media.description ? (
                  <DescriptionRenderer
                    description={media.description}
                    contentWidth={activeRightInnerWidth}
                    screenshotKey={getMediaScreenshotKey(media)}
                  />
                ) : null}
                {media.trailer ? <Trailer trailer={media.trailer} /> : null}
              </View>
              {characters.length > 0 ? (
                <CharacterShelf
                  characters={characters}
                  horizontalPadding={twoPaneRightPadding}
                />
              ) : null}
              {relations.length > 0 ? (
                <RelationShelves
                  relations={relations}
                  horizontalPadding={twoPaneRightPadding}
                />
              ) : null}
              {externalLinks.length > 0 ? (
                <View
                  style={{
                    paddingLeft: layout.rightPadStart,
                    paddingRight: layout.rightPadEnd,
                  }}
                >
                  <ExternalLinksSection
                    links={externalLinks}
                    isManga={media.type === "MANGA"}
                  />
                </View>
              ) : null}
              <View style={{ height: insets.bottom + 16 }} />
            </ScrollView>
          }
        />
      ) : (
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          contentInsetAdjustmentBehavior="automatic"
          showsVerticalScrollIndicator={false}
          // eslint-disable-next-line react-doctor/jsx-no-jsx-as-prop -- RefreshControl must be a live element; React Compiler memoizes it
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={() => {
                refetch().catch(() => {});
              }}
              tintColor={darkTheme.text}
              titleColor={darkTheme.text}
            />
          }
        >
          {!data ? (
            <View style={sectionStyle}>
              {loading ? (
                <DetailsSkeleton />
              ) : error ? (
                <EmptyState
                  title={String(
                    fbs(
                      "Could not find this title",
                      "Media not found error title",
                    ),
                  )}
                  description={`${String(
                    fbs(
                      "We ran into an unexpected error loading the requested title:",
                      "Media not found error description prefix",
                    ),
                  )} ${error?.message}`}
                />
              ) : null}
            </View>
          ) : media ? (
            <>
              <View style={sectionStyle}>
                <PosterInfoSection
                  media={media}
                  showScore={!hideScores || scoreRevealed}
                  revealScore={() => setScoreRevealed(true)}
                />
                <MediaListStatusButton media={media} />
                {media.mediaListEntry ? (
                  <MediaTrackingControls
                    media={media}
                    entry={media.mediaListEntry}
                  />
                ) : null}
                {media.description ? (
                  <DescriptionRenderer
                    description={media.description}
                    contentWidth={layout.contentWidth}
                    screenshotKey={getMediaScreenshotKey(media)}
                  />
                ) : null}
                {media.trailer ? <Trailer trailer={media.trailer} /> : null}
              </View>
              {characters.length > 0 ? (
                <CharacterShelf characters={characters} />
              ) : null}
              {relations.length > 0 ? (
                <RelationShelves relations={relations} />
              ) : null}
              <View style={sectionStyle}>
                <ExternalLinksSection
                  links={externalLinks}
                  isManga={media.type === "MANGA"}
                />
              </View>
            </>
          ) : (
            <View style={sectionStyle}>
              <EmptyState
                title={String(
                  fbs(
                    "Could not find this title",
                    "Media not found error title",
                  ),
                )}
                description={String(
                  fbs(
                    "We ran into an unexpected error loading the requested title.",
                    "Media not found empty response description",
                  ),
                )}
              />
            </View>
          )}
          {/* Bottom spacer instead of dynamic contentContainerStyle padding: works on
            Android (contentInset is iOS-only) and avoids react-doctor's dynamic-padding rule. */}
          <View
            style={{ height: Platform.OS === "ios" ? 16 : insets.bottom + 16 }}
          />
        </ScrollView>
      )}
      {media && layout.useTwoPane && isLiquidGlass && headerHeight > 0 ? (
        <View
          pointerEvents="none"
          style={[styles.continuousHeaderBar, { height: headerHeight }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  continuousHeaderBar: {
    backgroundColor: darkTheme.navBackground,
    borderBottomColor: "rgba(255,255,255,0.08)",
    borderBottomWidth: StyleSheet.hairlineWidth,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  genrePill: {
    backgroundColor: darkTheme.listItemBackground,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  genrePillText: {
    color: darkTheme.subText,
    fontFamily: Manrope.semiBold,
    fontSize: 13,
  },
  genrePillsContent: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  genrePillsScroll: {
    flexGrow: 0,
    marginBottom: 16,
  },
  heroActionsRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  heroButtonSlot: {
    flex: 1,
    flexDirection: "row",
  },
  heroMetaColumn: {
    flex: 1,
    gap: 10,
    minWidth: 0,
  },
  heroPosterFrame: {
    borderColor: "rgba(255,255,255,0.14)",
    borderWidth: StyleSheet.hairlineWidth,
  },
  heroSectionCompact: {
    marginBottom: 12,
  },
  heroStatRow: {
    flexDirection: "row",
    gap: 10,
  },
  heroStatusButton: {
    minHeight: 48,
    paddingVertical: 12,
  },
  heroTopRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 18,
    marginBottom: 16,
  },
  metaCard: {
    backgroundColor: darkTheme.listItemBackground,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  metaCardDivider: {
    backgroundColor: "rgba(255,255,255,0.08)",
    height: StyleSheet.hairlineWidth,
    marginVertical: 10,
  },
  metaCardFull: {
    backgroundColor: darkTheme.listItemBackground,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  metaCardLabel: {
    color: darkTheme.subHeader,
    fontFamily: Manrope.semiBold,
    fontSize: 11,
    letterSpacing: 0.6,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  metaCardStatValue: {
    color: darkTheme.text,
    fontFamily: Manrope.bold,
    fontSize: 17,
  },
  metaCardValue: {
    color: darkTheme.text,
    fontFamily: Manrope.semiBold,
    fontSize: 14,
  },
  root: {
    backgroundColor: darkTheme.background,
    flex: 1,
  },
  scoreRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
  },
  scoreSlotContent: {
    ...StyleSheet.absoluteFill,
    justifyContent: "center",
  },
  scoreSlotSpacer: {
    minHeight: 16,
    opacity: 0,
  },
  scoreStar: {
    height: 16,
    width: 16,
  },
  scoreValueSlot: {
    justifyContent: "center",
  },
  trackingCard: {
    backgroundColor: darkTheme.listItemBackground,
    borderColor: "rgba(255,255,255,0.08)",
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    paddingVertical: 2,
  },
  trackingDivider: {
    backgroundColor: "rgba(255,255,255,0.08)",
    height: StyleSheet.hairlineWidth,
  },
  paneScroll: {
    flex: 1,
    overflow: "hidden",
  },
  scroll: {
    backgroundColor: darkTheme.background,
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
  },
  averageScoreToggle: {
    flex: 1,
    flexDirection: "row",
    gap: 8,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
  },
  infoTable: {
    flex: 1,
    gap: 12,
  },
  infoContainer: {
    flex: 1,
    minWidth: 0,
  },
  infoLabel: {
    fontFamily: Manrope.regular,
    fontSize: 12.8,
    color: darkTheme.text,
    marginBottom: 4,
  },
  infoValue: {
    fontFamily: Manrope.semiBold,
    fontSize: 16,
    color: darkTheme.text,
  },
  posterAndInfoContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  posterActionOverlay: {
    alignItems: "flex-end",
    flex: 1,
    justifyContent: "flex-end",
    padding: 8,
  },
  stepperIcon: { height: 16, marginRight: 8, width: 16 },
  buttonsRow: {
    flexDirection: "row",
    width: "100%",
    alignItems: "center",
    marginBottom: 16,
  },
});
