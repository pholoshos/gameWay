# gameWay — the shelf

**Live: https://pholoshos.github.io/gameWay/**

A catalog for everything I write: playable story games, audiobooks, and works in progress. No accounts, no launcher — titles run in the browser straight from this repository.

## What's on the shelf

| Title | Kind | Status | Where |
|-------|------|--------|-------|
| **The Redemption Error — Operation Second Draft** | 3D story game | Playable | [pholoshos.github.io/the-redemption-error](https://pholoshos.github.io/the-redemption-error/) (separate repo) |
| **The Story of Small Myth** | Audiobook, 17 chapters | Listenable | [`titles/small-myth/`](titles/small-myth/) — audio files live in this repo |
| **gameWay Arcade** | SvelteKit mini-game portal | Prototype | [`main` branch](https://github.com/pholoshos/gameWay/tree/main) — lobby, auth, wallet, 7 mini-games, not hosted |
| Open slots | — | Reserved | Cards ready for the next novel, game, or audio story |

## Branches

- **`hub`** (this page) — the static storefront. Plain HTML/CSS/JS, no build step, served by GitHub Pages from the repository root.
- **`main`** — the original SvelteKit arcade prototype. Kept as-is; it is the ancestor of this hub and where the mini-games still live.

## Adding a title

1. Put cover art in `assets/` (portrait works best — cards are 5:8).
2. Copy an entry in [`js/catalog.js`](js/catalog.js) and change the fields:

```js
{
  id: "my-next-story",
  kind: "story",              // "game" | "audio" | "story"
  status: "live",             // "live" | "prototype" | "slot"
  action: "READ",             // button label, or null
  title: "My Next Story",
  subtitle: "Three chapters, one bad idea",
  tagline: "It started as a spreadsheet.",
  blurb: "Two sentences of pitch.",
  cover: "assets/my-next-story.jpg",   // or omit and use `poster`
  href: "titles/my-next-story/",       // folder in this repo, or a full URL
  accent: "#e4b56b",
  tags: ["crime", "audio"],
  meta: ["12 chapters"],
}
```

3. Add a page or folder for the content itself (see `titles/small-myth/` for a worked example: an HTML player driven by a `manifest.json` of audio files).
4. Commit and push to `hub`. Pages rebuilds automatically.

## Layout

```
index.html                 storefront
css/hub.css                one stylesheet, used by every page
js/catalog.js              the shelf — all titles live here
js/hub.js                  renders hero, filters and grid
assets/                    cover art
titles/small-myth/         audiobook player + manifest.json + audio/*.mp3
```

## Running locally

Static files, but ES modules need HTTP:

```bash
python3 -m http.server 8777
# open http://localhost:8777
```

## Notes

- The Small Myth audio files (~100 MB, 17 MP3s) are stored in this repository so the player works without a backend. Listening progress is stored only in your browser (`localStorage`).
- Voice performances in the Redemption Error game are generated with ElevenLabs.
- Stories, recordings and art here are my own work and are not licensed for reuse; the code is shared for reading.
