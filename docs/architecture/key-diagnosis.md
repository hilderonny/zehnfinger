# Key diagnosis („Statistik“)

Decisions 0057 (scope), 0058 (details); mockups `plans/M15-mockups/`.

## Data
`typing-session.js` logs `strokes` (`{position, key, time}`, wrong keys too). `main.js` `finishExercise` passes them to `recordKeyStats(progress, text, errorPositions, strokes)`, which also calls `updateDiagnosis`; games call it without strokes, so only typing-screen runs (course, adaptive, Wissenstexte) feed the diagnosis.

`progress.diagnosis` (`key-diagnosis.js` typedefs):
- `keys[char]`: `timed`, `ms` (weighted sum), `wrong[pressed]` (first wrong key per position, lowercase, layout keys without space).
- `pairs[prev + char]`: `hits`, `errors`, `timed`, `ms`; never with a space; capitals lowercased.
- `capitals`: same counts for capital letters.

Every run first decays all values by `KEY_DECAY` and drops entries below `PRUNE_BELOW`. Time of a position = its correct keystroke minus the previous position's correct keystroke; not timed: first character, gap over `MAX_GAP_MS`, position with an error. Error counts per key stay in `progress.keys` (0026); `keyCounts` joins both. `readProgress` validates the field (`readDiagnosis`); missing → `emptyDiagnosis()`.

## Derived (pure)
- `fingerCounts` (via `FINGER_OF_KEY`, thumb left out), `movementCounts` (`movementsOf(pair)`: target row home/upper/lower, `sameFinger`, `handChange`; plus `capitals`).
- `measure` (error rate or mean ms, null below `MIN_DIAG_HITS`; `measurePair` uses `MIN_PAIR_HITS`), `average`, `rating` (super / geht so / üben, relative), `heat` (0..1; errors absolute up to `HEAT_ERROR_RATE`, tempo relative).
- `hardestPairs`, `topConfusions`, `confusionHint`, `weaknessSentences`, `keyDetail` (popup lines). All German texts live here.

## Practice targets (M15b, 0059, 0060)
`practiceTargets(keyStats, diagnosis, allowed)` → up to 3 `Target`s (`{kind: 'key'|'pair'|'movement', id}`), labels `targetChip` (tile, title) and `targetName` (result, button). `text-generator.js` `generateTargetExercise` drills them (`movementPairs`) and adds words that practise one; keys only → `generateAdaptiveExercise`. `main.js` `weakTargets()` feeds the tile, `startAdaptive` and the button „Das üben“; `Run` adaptive holds `targets`.

## Page
`diagnosis-view.js` `renderDiagnosis(container, progress)`: tip box, toggle Fehler/Tempo (module state, not stored), `renderKeyboard` with inline heat backgrounds (`hsl(130→5 70% var(--heat-l))`, `--heat-l` per theme on `.keys`), hands SVG, pair list, movement list. Keys with data are clickable and open `.keys-popup`; a click elsewhere or Escape (`closeKeyPopup`, checked first in `main.js` keydown) closes it. Styles: `.keys-*` at the end of `styles.css`.
