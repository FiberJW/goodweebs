// Throwaway toggle for capturing App Store screenshots without exposing
// third-party cover art / titles (App Store guideline 4.1a). When on, images
// swap to original locally served artwork (served on 127.0.0.1:8099 during
// capture so zero generated art is bundled into production builds) and titles,
// character names, studios, synopses, and handles swap to invented ones.
//
// ponytail: FLIP BACK TO false BEFORE SHIPPING. Not meant for production —
// this is a manual screenshot aid, not a feature flag.
export const SCREENSHOT_MODE = false;

// Keep 0 when using original generated artwork; raise (e.g. 64) if shooting
// blurred real covers instead.
export const SCREENSHOT_BLUR_RADIUS = 0;

const SCREENSHOT_ASSET_BASE = "http://127.0.0.1:8099";

function assetUrl(file: string): string {
  return `${SCREENSHOT_ASSET_BASE}/${file}?v=2`;
}

const HERO_ANIME_TITLE = "Tidebound: Summer of Echoes";
const HERO_MANGA_TITLE = "Apex Drift: Touge Legends";
const HERO_ANIME_POSTER = "poster-01-tidebound.png";
const HERO_MANGA_POSTER = "poster-02-apex-drift.png";
const HERO_ANIME_STUDIO = "Harborlight Works";
const HERO_ANIME_DESCRIPTION =
  "When college student Haru returns to his misty hometown island for a summer funeral, an old lighthouse logbook points toward an impossible second tide. Standing on the stone stairs at dusk, he crosses paths with a silver-haired stranger carrying a glowing paper lantern.\n\nAs golden sparks drift across the harbor each night, Haru and his childhood friends race to piece together the island's forgotten clocktower signal before the final fireworks festival fades into dawn.";
const HERO_MANGA_DESCRIPTION =
  "Along the cedar-lined hairpins of Mount Kurokawa, a quiet late-night courier drifts a midnight coupe down the steepest pass in the prefecture. Word spreads fast through every hillside garage when seasoned locals realize he never touches the brakes before the final turn.\n\nChallenged by rival crews chasing midnight glory, the rookie driver balances early-morning deliveries with razor-thin downhill battles under amber foglights and roaring tire smoke.";

// Original non-hero posters cycled sequentially so adjacent grid cards differ.
const GENERAL_POSTERS = [
  "poster-03-cinderblade.png",
  "poster-04-neon-valkyrie.png",
  "poster-05-rainy-harbor.png",
  "poster-06-midnight-ramen.png",
  "poster-07-zero-g.png",
  "poster-08-glasswing.png",
  "poster-09-valkyrie-court.png",
  "poster-10-clockwork.png",
  "poster-11-ashfall.png",
  "poster-12-akebono.png",
  "poster-13-shibuya-band.png",
  "poster-14-bento-witch.png",
  HERO_ANIME_POSTER,
  HERO_MANGA_POSTER,
];

const HERO_ANIME_CHARS = ["char-01.png", "char-02.png", "char-03.png"];
const HERO_MANGA_CHARS = ["char-04.png", "char-05.png", "char-06.png"];
const ALL_CHARS = [...HERO_ANIME_CHARS, ...HERO_MANGA_CHARS];
const AVATARS = ["avatar-01.png", "avatar-02.png"];

// Convincing invented titles — deliberately original (see 4.1a).
const FAKE_NAMES = [
  "Cinderblade Chronicles",
  "Neon Valkyrie 2099",
  "The Apothecary of Rainy Harbor",
  "Midnight Ramen Club",
  "Zero-G Drifters Season 2",
  "Glasswing Symphony",
  "Valkyrie Court: Ace Point",
  "Clockwork Horizon",
  "Ashfall Exorcist",
  "Lanterns Over Akebono",
  "Rooftop Frequency",
  "Bento & Broomsticks",
  "Silverline Express",
  "Echoes of the Sunken Metro",
  "Starlight Over Shibuya",
  "Frostline Runners",
  "Paper Plane Weather",
  "The Last Cartographer",
  "Kurogane: Iron Bloom",
  "Solstice Academy",
  "Crimson Bell Requiem",
  "Overdrive Circuit: Stage 4",
  "Harbor of Paper Stars",
  "Summer at Kaze Station",
  "Velvet Orbit",
  "Twilight Foundry",
];

// Invented character names — deliberately not real IP characters (see 4.1a).
const FAKE_CHARACTER_NAMES = [
  "Haru Minato",
  "Sora Shirai",
  "Mei Kagami",
  "Renji Takahashi",
  "Kojiro Sato",
  "Kaito Hori",
  "Hana Mizuki",
  "Yui Aoyama",
  "Daiki Mori",
  "Rina Kobayashi",
  "Toma Hasegawa",
  "Natsuki Inoue",
  "Kenji Watanabe",
  "Mio Sakamoto",
  "Yuto Nakamura",
  "Kana Ishikawa",
  "Shohei Kimura",
  "Emi Takahashi",
  "Riku Yoshida",
  "Saki Matsumoto",
  "Koji Hayashi",
  "Mina Taniguchi",
  "Tsubasa Endo",
  "Chihiro Abe",
];

// Convincing AniList-style handles.
const FAKE_HANDLES = [
  "kai_watches",
  "mika.reads",
  "sora_98",
  "renji_tv",
  "hana_bento",
  "kenzo.dev",
  "yumi_frames",
  "taka_nightly",
];

// Invented animation studio names (see 4.1a).
const FAKE_STUDIOS = [
  "Studio Aozora",
  "Kaze Animation",
  "Tsukimi Pictures",
  "Silverframe Studio",
  "Cloudline Works",
  "Northstar Films",
  "Ginmaku Lab",
];

// Invented two-paragraph synopses without real IP, characters, or sources.
const FAKE_DESCRIPTIONS = [
  "Above a sprawling harbor city, students at Yukihana Observatory spend their afternoons restoring vintage weather balloons and chasing fleeting twilight signals. A calm semester shifts overnight when a long-dormant relay beacon broadcasts a melody nobody in town recognizes.\n\nPiecing together old rooftop notebooks and faded transit passes, the club traces the tune across bridges, night markets, and misty hillside shrines. Along the way, rival classmates learn that keeping the sky mapped is easier when everyone watches a different horizon.",
  "After inheriting a corner tea shop packed with chipped mugs and unlabeled recipe cards, Hana agrees to keep the counter open through the winter festival. Her first regular turns out to be a courier who insists on paying every tab with hand-drawn sketches of distant mountain towns.\n\nAs snow piles along the arcade eaves, neighborhood regulars drift in with small errands, forgotten heirlooms, and quiet stories. What begins as a temporary favor gradually turns the narrow shop into the warmest landmark on the block.",
  "In a riverside district powered by reclaimed clockwork ferries, mechanical engineer Kaito takes on a risky commission: repair the retired express cruiser before the annual regatta. The blueprints are incomplete, the shipyard is short on brass, and half the crew has never steered past the breakwater.\n\nWith only six weeks left before the tide turns, Kaito and his sharp-tongued navigator race through midnight test runs and sudden summer squalls to prove that old designs still have plenty of distance left in them.",
  "When a traveling bookbinder arrives at Kaze Station with a trunk full of blank almanacs, local library clerk Mei volunteers to catalog the collection before the monsoon season begins. Each volume stays stubbornly empty until a reader leaves a pressed leaf or ticket stub between its pages.\n\nWord spreads quickly across the valley, drawing curious messengers, retired astronomers, and stubborn musicians into the quiet reading room. Together they piece together an unexpected portrait of the towns linked along the northern loop.",
];

const titleIndexMap = new Map<string, number>();
const posterIndexMap = new Map<string, number>();
const charIndexMap = new Map<string, number>();
let nextTitleIndex = 0;
let nextPosterIndex = 0;
let nextCharIndex = 0;

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function getSequentialIndex(
  map: Map<string, number>,
  key: string,
  next: () => number,
): number {
  const existing = map.get(key);
  if (existing !== undefined) return existing;
  const assigned = next();
  map.set(key, assigned);
  return assigned;
}

function isHeroAnimeKey(value?: string | null): boolean {
  if (!value) return false;
  return /summer time rendering|summertime render|tidebound|^129201$/i.test(
    value,
  );
}

function isHeroMangaKey(value?: string | null): boolean {
  if (!value) return false;
  return /^initial d$|^apex drift: touge legends$|^30375$/i.test(value.trim());
}

function isHeroMangaCharacter(value?: string | null): boolean {
  if (!value) return false;
  return /藤原|高橋|takumi|bunta|ryosuke|keisuke/i.test(value);
}

// Keep poster art and fake title aligned: once a title gets index i,
// its poster prefers poster index i unless pinned to a hero entry.
export function fakeName<T extends string | null | undefined>(real: T): T {
  if (!SCREENSHOT_MODE || !real) return real;
  if (isHeroAnimeKey(real)) return HERO_ANIME_TITLE as T;
  if (isHeroMangaKey(real)) return HERO_MANGA_TITLE as T;
  const idx = getSequentialIndex(titleIndexMap, real, () => nextTitleIndex++);
  return FAKE_NAMES[idx % FAKE_NAMES.length] as T;
}

export function fakePosterUri(realUri: string, key?: string): string {
  if (!SCREENSHOT_MODE || !realUri) return realUri;
  if (isHeroAnimeKey(key)) return assetUrl(HERO_ANIME_POSTER);
  if (isHeroMangaKey(key)) return assetUrl(HERO_MANGA_POSTER);

  const lookupKey = key && key.length > 0 ? key : realUri;
  const existingTitleIdx = key ? titleIndexMap.get(key) : undefined;
  const idx =
    existingTitleIdx !== undefined
      ? existingTitleIdx
      : getSequentialIndex(posterIndexMap, lookupKey, () => nextPosterIndex++);
  return assetUrl(GENERAL_POSTERS[idx % GENERAL_POSTERS.length]);
}

export function fakeCharacterUri(realUri: string, key?: string): string {
  if (!SCREENSHOT_MODE || !realUri) return realUri;
  const lookupKey = key && key.length > 0 ? key : realUri;
  if (isHeroMangaCharacter(key)) {
    const idx = getSequentialIndex(charIndexMap, lookupKey, () => nextCharIndex++);
    return assetUrl(HERO_MANGA_CHARS[idx % HERO_MANGA_CHARS.length]);
  }
  const idx = getSequentialIndex(charIndexMap, lookupKey, () => nextCharIndex++);
  return assetUrl(ALL_CHARS[idx % ALL_CHARS.length]);
}

export function fakeTrailerUri(realUri: string): string {
  if (!SCREENSHOT_MODE || !realUri) return realUri;
  return assetUrl("trailer-01-tidebound.png");
}

export function fakeAvatarUri<T extends string | null | undefined>(
  realUri: T,
  key?: string,
): T {
  if (!SCREENSHOT_MODE || !realUri) return realUri;
  const idx = hash(key || realUri) % AVATARS.length;
  return assetUrl(AVATARS[idx]) as T;
}

export function fakeBannerUri<T extends string | null | undefined>(
  realUri: T,
): T {
  if (!SCREENSHOT_MODE || !realUri) return realUri;
  return assetUrl("banner-01.png") as T;
}

export function fakeHandle<T extends string | null | undefined>(real: T): T {
  if (!SCREENSHOT_MODE || !real) return real;
  return FAKE_HANDLES[hash(real) % FAKE_HANDLES.length] as T;
}

export function fakeCharacterName<T extends string | null | undefined>(
  real: T,
): T {
  if (!SCREENSHOT_MODE || !real) return real;
  return FAKE_CHARACTER_NAMES[hash(real) % FAKE_CHARACTER_NAMES.length] as T;
}

export function fakeStudio<T extends string | null | undefined>(
  real: T,
  key?: string,
): T {
  if (!SCREENSHOT_MODE || !real) return real;
  if (isHeroAnimeKey(key)) return HERO_ANIME_STUDIO as T;
  return FAKE_STUDIOS[hash(real) % FAKE_STUDIOS.length] as T;
}

export function fakeDescription<T extends string | null | undefined>(
  real: T,
  key?: string,
): T {
  if (!SCREENSHOT_MODE || !real) return real;
  if (isHeroAnimeKey(key)) return HERO_ANIME_DESCRIPTION as T;
  if (isHeroMangaKey(key)) return HERO_MANGA_DESCRIPTION as T;
  return FAKE_DESCRIPTIONS[hash(real) % FAKE_DESCRIPTIONS.length] as T;
}
