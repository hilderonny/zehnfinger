# Game „Meteoritenschauer“

Decisions 0040 (scope, rules) and 0041 (details). Plan and approved mockups: `plans/M9-meteor-shower.md`, `plans/M9-mockups/`.

## Modules
- `meteor-game.js` (pure): `gameWords(progress)` (word pool from `practiceChars`), `newGame`, `step(state, seconds, random)` (fall, ground hits, spawn, waves; events `hit`/`wave`), `typeKey(state, char)` (`target`/`letter`/`destroyed`/`wrong`), `waveParams`, `destroyedText`, `correctPercent`. Meteor `y` runs from 0 (top) to 1 (shield line).
- `meteor-view.js` (DOM): `mountMeteorGame` builds `#game-scene` (one SVG 1000 × 440: stars, ground, shield line, cannon, `.meteor[data-word]` groups, HUD, „Welle n“ banner) and the HTML `.game-panel` overlay for pause and round end. It runs the `requestAnimationFrame` loop (≤ 100 ms per step), plays the error tone, flashes, laser and burst, highlights the next key on `#game-keyboard`, and shows `#game-again`/`#game-resume`/`#game-leave` by phase (`idle`, `playing`, `paused`, `over`).

## Wiring (`main.js`)
- `#game-tile` beside `#adaptive-tile` in `.tile-row`, shown when `worldUnlocked(progress, 1)`, with „Rekord n“ from `progress.games.meteor`.
- Screen `game`: `gameKey` routes keydown: Escape pauses, then leaves; in pause a letter or Enter resumes; at round end Enter starts again. Shift alone and space are wrong keys.
- Round end (`finishGame`): `recordPractice` with correct keystrokes, one `recordKeyStats` over `destroyedText`, `recordGameRecord`, save, break check, `pass` tone. Leaving earlier saves nothing.
- `showScreen` stops the game on any other screen; tab hidden, window blur and opening settings pause it.
