# M9: Small games – Meteoritenschauer

> One game in this milestone (0040); the rocket race is M13. Approved mockups: `plans/M9-mockups/` (1 start tile, 2 game light/dark, 3 round end; generator `mockup.mjs` with the SVG drawing code). Match them; reuse their drawing code where it fits.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0012, 0019, 0026, 0038, 0040. `docs/architecture/overview.md`, `docs/architecture/star-map.md` (space colours), `docs/architecture/testing.md`.
2. Affected files: `app/index.html`, `app/styles.css`, `app/src/main.js`, `app/src/progress.js`, new `app/src/meteor-game.js` (pure), new `app/src/meteor-view.js` (DOM), `app/sw.js`, `tests/unit/progress.test.mjs`, new `tests/unit/meteor-game.test.mjs`, `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`, `docs/spec.md`, `README.md` (if it lists features).
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Scope | One game „Meteoritenschauer“ (owner). Further games are own milestones (rocket race: M13). |
| Entry | Tile `#game-tile` beside „Schwachstellen üben“ in one row above „Welten“: „☄️ Meteoritenschauer“ and, if a record exists, „Rekord n“ (mockup 1). |
| Unlock | Tile shown only when world 2 is unlocked (`worldUnlocked(progress, 1)`), i.e. world 1 is done (owner). |
| Words | Lowercase forms of `WORDS`, length 2–8, all characters in `practiceChars(progress)`; duplicates removed. Fewer than 20 → fill up to 20 with 3-letter groups drawn from those characters. |
| Play | Meteors fall from the top to the ground line; each carries a word. The first key picks the meteor whose word starts with it (lowest one if several); further keys go to that word. Word complete → laser from the cannon, meteor bursts, points. Two meteors on screen never share a first letter. |
| Wrong key | No penalty besides a short red flash of the targeted word (or the cannon if no target) and the error tone; the word stays and can be continued (owner; unlike 0012). Space, Shift-only and keys outside the word are wrong keys; Escape is not. |
| Round end | Schutzschild with 3 points; a meteor reaching the ground costs 1; at 0 the round ends (owner). |
| Waves | Wave n has 6 + 2n meteors; fall time `max(4, 12 − (n − 1))` s; spawn gap `max(0.9, 2.6 − 0.2 (n − 1))` s; at most 5 on screen. Next wave starts 2 s after the last meteor of a wave is gone, with a „Welle n“ banner for those 2 s. |
| Points | 10 per letter of a destroyed word. No wave bonus. |
| Rewards | Only points and a personal record (best points), shown on the tile and at round end („Neuer Rekord! (vorher n)“). No stars, badges or unlocks (owner, 0019). |
| Counting | Correctly typed letters add to `totalKeystrokes` (via `recordPractice`). Each destroyed word updates key statistics with its error positions (`recordKeyStats(progress, word, errors)`); keys on a word that was not finished do not count there. Progress is saved at round end only. |
| Keyboard | On-screen keyboard as in exercises, keys of `practiceChars` coloured; the next key of the targeted word is highlighted; no target or round over → no highlight (owner). |
| Screen | New screen `game` (`body[data-screen="game"]`), head „Meteoritenschauer“ + „← Sternenkarte“; scene `viewBox` 1000 × 440 on the dark space background (`--space-*`); HUD in the scene: „Punkte n“ left, „Welle n“ centre, „Schutzschild“ with 3 ◆ right. |
| Round end view | Panel in the scene (mockup 3): „Der Schutzschild ist leer!“, „n Punkte“, record line (new record in green, else „Rekord n“), „w Wörter · Welle n · p % richtig“ (p = correct / all keystrokes, rounded). Buttons „Nochmal“ and „← Sternenkarte“ below the keyboard; Enter = Nochmal, Escape = back. |
| Pause | Escape during play or leaving the tab (`visibilitychange`) or window blur pauses; panel „Pause“ with „Weiter“ (any letter key or Enter continues) and „← Sternenkarte“. Escape in pause goes back; the unfinished round is discarded without saving. |
| Sound, break | Error tone on wrong key; `pass` tone at round end. Break timer: keystrokes call `noteActivity`; break box check only at round end (shown in the round-end panel below the stats, same text as on the result screen). |
| Progress format | Version stays 2; new optional field `games: { meteor?: { record: number } }`; missing → `{}`; invalid value → whole progress invalid as for other fields. Export/import carries it. |
| Motion | Meteors move by `requestAnimationFrame`; game logic steps with the elapsed time (capped at 100 ms per frame). Laser line and burst ≈ 250 ms, CSS/SVG only. |

## 2. Target state
After world 1, the start screen shows the game tile. Clicking it opens the game screen; the round starts at once with wave 1. Typing words destroys meteors; the round ends when the shield is empty; the round-end panel shows points, record and stats; „Nochmal“ starts a new round.

Pure module `meteor-game.js` (no DOM, clock or randomness; `random` injected, time passed in):
```js
/** @typedef {{id: number, word: string, x: number, y: number, speed: number, typed: number, errors: number[]}} Meteor */  // x 0–1000, y 0 (top) – 1 (ground)
/** @typedef {{words: string[], wave: number, toSpawn: number, spawnIn: number, pauseIn: number, meteors: Meteor[], target: number|null,
 *   shield: number, points: number, destroyed: {word: string, errors: number[]}[], correct: number, wrong: number, over: boolean, nextId: number}} GameState */
export function gameWords(progress)                 // word pool per the „Words“ rule
export function newGame(words)                       // wave 1, shield 3
export function step(state, seconds, random)         // spawn, fall, ground hits, waves; returns new state + events [{type:'hit'|'wave', …}]
export function typeKey(state, char)                 // returns {state, event: 'target'|'letter'|'destroyed'|'wrong'}
export function waveParams(wave)                     // {count, fallSeconds, spawnGap}
```
Meteor x: random in 80–920, at least 120 from the meteors spawned last 2 s if possible.

## 3. Steps
1. `progress.js`: `games` field (empty, read, validate), `recordGameRecord(progress, game, points)` returning `{progress, previous}`.
2. `meteor-game.js` with the functions above.
3. `meteor-view.js`: render scene (reuse mockup SVG: starfield, ground, cannon, meteor with tail and word pill, HUD, panels), animation loop, input handling hooks for `main.js`.
4. `index.html`: tile row, `#game` screen section, round-end buttons. `styles.css`: tile, scene, flash, laser, burst; light and dark.
5. `main.js`: tile visibility and text, screen switch, keydown routing for screen `game`, round end → save, record, sounds, break; Escape/back navigation to the star map.
6. `sw.js`: add new files to `ASSETS`, bump `CACHE`.
7. Docs (section 5).

## 4. Tests
- `meteor-game.test.mjs`: word pool (only learned chars, lowercase, 2–8, fill-up to 20); targeting picks the lowest meteor with that first letter; wrong key keeps target and records error position; destroy gives 10 × length and frees target; no two meteors share a first letter; ground hit costs one shield, 0 → `over`; wave params for waves 1, 5, 12 (limits); wave change after 2 s pause; at most 5 meteors; deterministic with `createRandom`.
- `progress.test.mjs`: `games` missing → `{}`; valid round-trip; invalid record → null; `recordGameRecord` keeps the higher value and returns the previous.
- e2e: tile hidden on fresh progress, visible with world 1 done; open game, read the word of the first meteor (`data-word` on its group, after `page.clock` advances), type it, points become 10 × length; Escape → pause, Escape → star map.

## 5. Docs
`docs/glossary.md` (Spiel, Meteoritenschauer, Meteor, Schutzschild, Welle, Rekord), `docs/architecture/overview.md` (new modules, screen `game`), `docs/spec.md` (Funktionen: game moves from „Später“ to the list; Ausbaustufen row M9), `README.md` if it lists features, `docs/status.md`.

## 6. Acceptance
- [x] `npm run check` green
- [x] Checked in the running app (light and dark), matches the mockups
- [x] Docs and `docs/status.md` updated in the same commit
