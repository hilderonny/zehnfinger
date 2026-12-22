# Game „Raketenrennen“

Decisions 0052 (scope, rules) and 0053 (details). Plan and approved mockups: `plans/M13-rocket-race.md`, `plans/M13-mockups/`. Built like the meteor game (`meteor-game.md`).

## Modules
- `race-game.js` (pure): `RACE_LENGTH` (100), `raceText(words, random)` (pool from `gameWords`), `newRace`, `typeKey(state, char, ms)` (`letter`/`wrong`/`finished`; wrong blocks, error position once; `times` = whole ms per character), `ghostIndex(ghost, ms)`, `raceStats` (`ms`, Anschläge/Min., % richtig), `formatRaceTime` (`0:42,6`).
- `race-view.js` (DOM): `mountRaceGame` builds `#race-scene` (SVG 1000 × 440: stars, lanes, start, chequered finish, planet, rockets `.race-rocket`, trail, HUD, `.race-countdown`), the HTML `.race-pill[data-text]` and the shared `.game-panel` for pause and finish. Phases `idle`, `countdown` (3 × 1 s), `racing` („Los!“ for 0.5 s), `paused`, `finished`. Clock from `performance.now()`: `base` + time since the last resume; a pause during the countdown restarts it.

## Wiring (`main.js`)
- `#race-tile` after `#game-tile`, shown when `worldUnlocked(progress, 4)`, with „Rekord m:ss,t“.
- Screen `race`: `raceKey` routes keydown: Escape pauses (countdown, racing), else leaves; in pause a letter or Enter resumes; at the finish Enter starts again; only one-character keys are typed.
- Finish (`finishRace`): `recordPractice(100)`, `recordKeyStats` over the text, `recordRaceTime` (lower time keeps its ghost; `games.race = {record, ghost}`), save, break check, `pass` tone. Leaving earlier saves nothing.
- `showScreen` stops the race on any other screen; tab hidden, window blur, settings and posture hint pause it.
