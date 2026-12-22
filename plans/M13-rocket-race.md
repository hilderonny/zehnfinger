# M13: Small games – Raketenrennen

> Second small game (0040, 0052). Approved mockups: `plans/M13-mockups/` (1 start tile, 2 countdown, 3 race light/dark, 4 finish; generator `mockup.mjs` with the SVG drawing code). Match them; reuse their drawing code where it fits.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0012, 0019, 0040, 0041, 0052. `docs/architecture/meteor-game.md` (pattern to follow), `docs/architecture/star-map.md` (space colours), `docs/architecture/testing.md`.
2. Affected files: `app/index.html`, `app/styles.css`, `app/src/main.js`, `app/src/progress.js`, new `app/src/race-game.js` (pure), new `app/src/race-view.js` (DOM), `app/sw.js`, `tests/unit/progress.test.mjs`, new `tests/unit/race-game.test.mjs`, `tests/e2e/typing.test.mjs`, docs (section 5).
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Idea | Own rocket („Du“, lower lane) against a dashed ghost rocket („Rekord“, upper lane) that replays the best run; start line left, chequered finish line and planet right (mockup 3) (owner). |
| Unlock | Tile `#race-tile` „🚀 Raketenrennen“ in the tile row after `#game-tile`, shown when `worldUnlocked(progress, 4)` (world 4 done) (owner). With a record: „Rekord 0:42,6“ (mockup 1). |
| Text | Exactly 100 characters from `gameWords(progress)` (meteor pool), words separated by single spaces, no leading/trailing space (owner). Rule: add random pool words while at least 3 characters would remain after the word and its space; the last word has exactly the remaining length: a random pool word of that length, else a letter group of that length built like the meteor fill-up groups (no doubled neighbour). |
| Progress on track | Rocket x = start + (finish − start) × typed / 100. Typed part of the text pill turns blue; the next character is underlined in yellow; the pill shows a window around the cursor with „…“ for cut text (mockup 3). |
| Wrong key | Blocks like exercises (0012): error tone, short red flash of the own rocket, position recorded once per character; no time penalty (owner). Shift alone is ignored; space is a normal character. |
| Countdown | „3“, „2“, „1“ (1 s each) then „Los!“ (0.5 s, rockets may already move) in the centre of the scene; keys during „3/2/1“ are ignored. Time counts from „Los!“ (owner). |
| Ghost | Best run stored as `ghost: number[]`: 100 integers, ms since „Los!“ when character i+1 was typed (non-decreasing, last = record). Ghost position at time t = number of entries ≤ t. No record yet → no ghost rocket, HUD „Rekord –“. |
| Ahead label | „vorn!“ (green) beside the own rocket while it is ahead of the ghost; nothing otherwise (mockup 3). |
| HUD | „Zeit m:ss,t“ left (yellow value), „Rekord m:ss,t“ right; time format `formatRaceTime(ms)`: minutes, seconds with 2 digits, tenths, comma (`0:42,6`). |
| Finish | After the 100th character: panel „Im Ziel!“, time big, record line („Neuer Rekord! (vorher 0:42,6)“ green, first race just „Neuer Rekord!“, else „Rekord 0:38,9“), „n Anschläge/Min. · p % richtig“ (n = round(100 / minutes), p = round(100 × 100 / (100 + wrong keys))). Buttons „Nochmal“, „← Sternenkarte“ below the keyboard; Enter = Nochmal, Escape = back (mockup 4). |
| Record | Lower time wins; equal time keeps the old ghost. No minimum accuracy (owner). |
| Rewards, counting | Record only, no stars, badges, unlock or mastery (owner, 0019). At finish: `recordPractice(progress, 100)`, `recordKeyStats(progress, text, errorPositions)`, record and ghost, save, break check, `pass` tone. Leaving earlier saves nothing. |
| Pause | Like the meteor game: Escape, hidden tab, window blur or opening settings pause (clock stops, ghost too); panel „Pause“ with „Weiter“ (letter or Enter continues, not typed) and „← Sternenkarte“; Escape in pause leaves. Pause during countdown restarts the countdown on resume. |
| Keyboard | On-screen keyboard with `practiceChars` coloured; next character highlighted; none during countdown and after finish. |
| Screen | New screen `race` (`#race` section like `#game`, head „Raketenrennen“ + „← Sternenkarte“), scene `viewBox` 1000 × 440 on the space background. |
| Progress format | Version stays 2; `GAME_IDS` gains `race`; `games.race?: {record: number, ghost: number[]}` (record in ms). `meteor` keeps `{record}`. Invalid race entry (ghost not 100 non-decreasing counts or last ≠ record) → whole progress invalid as for other fields. |

## 2. Target state
After world 4 the start screen shows the race tile. Clicking it opens the race screen with the countdown; typing moves the rocket; the ghost of the best run flies alongside; at the finish the panel shows time, record and stats; „Nochmal“ starts a new text.

Pure module `race-game.js` (no DOM, clock or randomness; `random` and time `ms` passed in):
```js
export const RACE_LENGTH = 100;
/** @typedef {{text: string, typed: number, errors: number[], wrong: number, times: number[]}} RaceState */  // times: ms per typed char, becomes the ghost
export function raceText(words, random)        // per the „Text“ rule, length RACE_LENGTH
export function newRace(text)
export function typeKey(state, char, ms)       // {state, event: 'letter'|'wrong'|'finished'}
export function ghostIndex(ghost, ms)          // characters the ghost has typed at ms
export function raceStats(state)               // {ms, speed, percent}
export function formatRaceTime(ms)             // '0:42,6'
```
`progress.js`: `recordRaceTime(progress, ms, ghost)` → `{progress, previous: number|null}`.

## 3. Steps
1. `progress.js`: `race` game id, validation, `recordRaceTime`.
2. `race-game.js` with the functions above.
3. `race-view.js`: `mountRaceGame` (scene from the mockup SVG: starfield, lanes, start, finish, planet, rockets, HUD, text pill, countdown, panels), `requestAnimationFrame` loop for clock and ghost, flash, phases `countdown`, `racing`, `paused`, `finished`.
4. `index.html`: `#race-tile`, `#race` section with buttons. `styles.css`: light and dark.
5. `main.js`: tile, screen switch (`showScreen` stops the race), key routing, finish → save, pause hooks.
6. `sw.js`: new files in `ASSETS`, bump `CACHE`.
7. Docs (section 5).

## 4. Tests
- `race-game.test.mjs`: text length 100, only pool characters and single spaces, no edge spaces, deterministic with `createRandom`; wrong key keeps position and records the error position once; 100th char → `finished`; `times` non-decreasing; `ghostIndex` at 0, between, after end; `raceStats` speed and percent; `formatRaceTime` (0, 42 600, 61 050 → „1:01,0“).
- `progress.test.mjs`: race entry round-trip; invalid ghost (length, order, last ≠ record) → null; `recordRaceTime` keeps the lower time and its ghost, returns previous.
- e2e: race tile hidden with world 3 done, visible with world 4 done; open race, `page.clock` past the countdown, type the text (read from the pill's `data-text`), finish panel shows „Neuer Rekord!“; tile shows the record.

## 5. Docs
New `docs/architecture/race-game.md` and index row; `docs/glossary.md` (Raketenrennen, Geisterrakete, Rekordzeit); `docs/architecture/overview.md` (modules, screen `race`); `docs/spec.md` (game list, Ausbaustufen row M13); `README.md` if it lists features; `docs/status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app (light and dark), matches the mockups
- [ ] Docs and `docs/status.md` updated in the same commit
