/*
 * The whole storefront reads from this file.
 * Add a title: copy an entry, change the fields, drop cover art in assets/.
 *
 *   kind     "game" | "audio" | "story"
 *   status   "live" (playable/listenable now) | "prototype" | "slot"
 *   href     where the Play / Listen button goes — external URL, folder, or null
 *   cover    image path, or null to draw a typographic poster from `poster`
 */

export const BRAND = {
  name: "gameWay",
  handle: "pholoshos",
  tagline: "Story-first games, audiobooks and whatever else I write.",
  repo: "https://github.com/pholoshos/gameWay",
};

export const TITLES = [
  {
    id: "redemption-error",
    kind: "game",
    status: "live",
    action: "PLAY",
    title: "The Redemption Error",
    subtitle: "Operation Second Draft",
    tagline: "They said it was a second chance. They meant a last one.",
    blurb:
      "A ten-chapter 3D adventure through the Redemption Initiative — the prison release, the one-way ship, the colony that runs on a chore wheel and pays in tomatoes. Walkable scenes, dialogue choices, six kinds of minigames, and every line voiced.",
    cover: "assets/redemption-error.jpg",
    href: "https://pholoshos.github.io/the-redemption-error/",
    accent: "#e4b56b",
    tags: ["3D", "story-driven", "sci-fi", "dark comedy"],
    meta: ["10 chapters", "814 voiced lines", "browser, no install"],
    featured: true,
  },
  {
    id: "small-myth",
    kind: "audio",
    status: "live",
    action: "LISTEN",
    title: "The Story of Small Myth",
    subtitle: "Seventeen chapters, read end to end",
    tagline: "The whole thing, out loud.",
    blurb:
      "The complete story as an audiobook. Chapters play in order, your place is remembered per chapter, and nothing needs an account.",
    poster: { from: "#20303f", to: "#0a1016", kicker: "AUDIO", accent: "#7fb0d8" },
    href: "titles/small-myth/",
    accent: "#7fb0d8",
    tags: ["audiobook", "17 chapters"],
    meta: ["~100 MB", "no app needed"],
  },
  {
    id: "gameway-arcade",
    kind: "game",
    status: "prototype",
    action: "SEE CODE",
    title: "gameWay Arcade",
    subtitle: "Lobby, accounts, wallet, seven mini-games",
    tagline: "The prototype this hub grew out of.",
    blurb:
      "A SvelteKit arcade: a game lobby with filtering, login and registration, a deposit/withdrawal wallet, and seven playable mini-games — CyberSnake, StarShooter, Gravity Jump, Color Match, Flappy Bird, Memory Match, Speed Racer. It lives on the `main` branch of this repository and is not hosted yet.",
    href: "https://github.com/pholoshos/gameWay/tree/main",
    accent: "#9fd8ff",
    tags: ["sveltekit", "arcade", "prototype"],
    meta: ["7 mini-games", "not hosted"],
  },
  {
    id: "slot-1",
    kind: "story",
    status: "slot",
    action: null,
    title: "Open slot",
    subtitle: "The next thing, when it is ready",
    blurb:
      "Copy an entry in js/catalog.js, add cover art to assets/, and this card becomes a title.",
    poster: { from: "#1a1a1e", to: "#0c0c10", kicker: "NEXT", accent: "#6b6b78" },
    href: null,
    accent: "#6b6b78",
    tags: [],
    meta: [],
  },
  {
    id: "slot-2",
    kind: "game",
    status: "slot",
    action: null,
    title: "Open slot",
    subtitle: "Room for another game",
    blurb:
      "The grid is built for more: games, stories, audio, or anything that starts as a document and ends up somewhere you can walk around in.",
    poster: { from: "#1a1a1e", to: "#0c0c10", kicker: "NEXT", accent: "#6b6b78" },
    href: null,
    accent: "#6b6b78",
    tags: [],
    meta: [],
  },
];

export const FILTERS = [
  { id: "all", label: "All" },
  { id: "game", label: "Games" },
  { id: "audio", label: "Audio" },
  { id: "story", label: "Stories" },
  { id: "dev", label: "In development" },
];
