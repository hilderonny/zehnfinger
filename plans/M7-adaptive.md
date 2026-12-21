# M7: Adaptive practice of weak keys

> Planned before M5/M6 (0029), adapted to the M6 course (worlds, exercises, progress v2, ghost fingers).

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0019, 0026, 0028, 0031, 0033, 0034. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/progress.js`, `app/src/save-state.js`, `app/src/text-generator.js`, `app/src/main.js`, `app/src/lesson-overview-view.js`, `app/src/result-view.js`, `app/index.html`, `app/styles.css`, `app/sw.js`, new `app/src/key-stats.js`, `tests/unit/*`, `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Measuring | Per key: weighted keystrokes and errors; after each exercise old values × 0.9; ranked by error rate; a key counts from 20 weighted keystrokes (0026). |
| Start | Tile „Schwachstellen üben“ on the world overview, above the „Welten“ heading, with up to 3 weakest keys; only keys with errors; hidden while there are none (0026). |
| Key set | Weak keys and text use the characters learned up to the highest **done** exercise (`isDone`), not the highest open one: an open but unpassed exercise brings keys the child has not practised yet. Nothing done → no tile. Refines „keys of unlocked lessons“ of 0026 for the M6 open rule. |
| Credit | Counts for `totalKeystrokes` (amount badges) and key statistics; no stars, records, open rule, exercise entries, speed or Fehlerfrei/Dreifach-Stern badges (0019, 0026, 0033, 0034). Result shows accuracy, speed, „Geübt: k ö g“. |
| Text | Like a world-1 drill exercise: ≤ 80 chars, first half drills of the weak keys (each tripled first, then random groups, never a strict alternation, 0028), then words containing a weak key from the learned characters; fewer than 10 such words (e.g. only `, . -` weak) → drills only (0026). |
| Exercise screen | No Vormachen, no „Zeig's mir“, no stage hint, no Zeigen card; ghost fingers rest on the home row as on every exercise. |
| Navigation | Escape and „Übersicht“ on an adaptive exercise or its result go to the world overview, not to a world. |

## 2. Target state
**Progress** (`progress.js`, stays `version: 2`): `Progress` gets `keys: Record<string, {hits: number, errors: number}>` (finite numbers ≥ 0, `errors ≤ hits`; key = a lowercase non-space character of `learnedChars(EXERCISES.length - 1)`). `emptyProgress` and v1 migration give `keys: {}`; a v2 file without `keys` reads with `{}`; invalid `keys` → `readProgress` returns null. `readProgress` must copy `keys` (it rebuilds the object). An older cached app drops `keys` when it saves; accepted.
- New `recordKeyStats(progress, text, errorPositions) → Progress` (uses `updateKeyStats`) and `recordPractice(progress, textLength) → Progress` (adds to `totalKeystrokes` only).
- New `doneIndex(progress) → number`: highest index with `isDone`, −1 if none. `save-state.js` keeps its own „highest open“ rule.
- Course exercises call `recordResult` and `recordKeyStats`; adaptive exercises call `recordPractice` and `recordKeyStats`.

**Pure `key-stats.js`:** `KEY_DECAY = 0.9`, `MIN_HITS = 20`, `WEAK_KEY_COUNT = 3`.
- `updateKeyStats(keys, text, errorPositions) → keys`: multiply every existing entry by `KEY_DECAY`, then for every character of `text` except space add 1 hit to `char.toLowerCase()` and 1 error if its position is in `errorPositions` (`A` counts for `a`). Immutable.
- `weakestKeys(keys, allowed: Set<string>) → string[]`: keys in `allowed` with `hits ≥ MIN_HITS` and `errors > 0`, sorted by `errors / hits` descending, ties by key (`localeCompare('de')`), first `WEAK_KEY_COUNT`.
- `practiceChars(progress) → Set<string>`: lowercase non-space characters of `learnedChars(doneIndex(progress))`; empty set when `doneIndex` is −1.

**`text-generator.js`:** extract the drill-then-words builder of the `drill` kind into a shared function; `generateExercise` uses it unchanged in behaviour (output for a seed may change, its tests stay green). New `generateAdaptiveExercise(weakKeys, exerciseIndex, random)`: drills of `weakKeys`, words from `wordsForExercise(exerciseIndex)` (with `exerciseIndex = doneIndex`) that contain a weak key case-insensitively (capitalised nouns included once Großbuchstaben are learned).

**UI:**
- Overview: button `#adaptive-tile` (accent style, own row above `#lessons-title`) „Schwachstellen üben“ with the weak keys as `<kbd>`; hidden when `weakestKeys` is empty. Rendered by `renderLessonOverview` or a small helper in `lesson-overview-view.js`.
- Exercise title „Schwachstellen · k ö g“; `#show-me` and `#stage-hint` hidden; no demo.
- Result for adaptive runs: stars line empty and hidden, no record/fewer-errors/comeback lines, message „Geübt: k ö g“, „Nächste Übung“ hidden; new badges (amount) and break hint as for course exercises; pass/fail tone by 90 %. `renderResult` gets the run (`current`) instead of the index.
- „Nochmal“ starts a new adaptive exercise with freshly computed weak keys; none left → overview.
- `main.js` replaces `exerciseIndex` by `current = {kind: 'course', index} | {kind: 'adaptive', keys}`; `worldIndex` stays for course runs.

## 3. Steps
1. `key-stats.js`; `keys`, `recordKeyStats`, `recordPractice`, `doneIndex` in `progress.js`.
2. `text-generator.js` refactor and `generateAdaptiveExercise`.
3. Overview tile, exercise and result screens, `main.js`, `index.html`, `styles.css` (both themes).
4. `app/sw.js`: add `src/key-stats.js` to `ASSETS`, bump `CACHE`.
5. Tests (section 4), docs (section 5).

## 4. Tests
- `key-stats.test.mjs`: hits and errors per character, space ignored, capitals count for the letter; decay before adding; input not mutated; `weakestKeys` ignores keys below 20 hits, without errors and outside `allowed`, sorts by rate, ties by key, at most 3; `practiceChars` is empty for empty progress, `f j` after `fj` passed, and grows with done exercises (not with merely open ones).
- `progress.test.mjs`: `recordPractice` adds keystrokes and leaves `exercises` untouched; `recordKeyStats` stores stats; v2 data without `keys` and v1 data read with `keys: {}`; `keys` survive `readProgress(serializeProgress(p))`; invalid `keys` (errors > hits, negative, space, two-char key, capital, unknown character) → null; `doneIndex` −1, then follows passed exercises.
- `text-generator.test.mjs`: adaptive text for several seeds and weak-key sets (incl. one key, a capital-world index, `, . -` only): ≤ 80 chars, only learned characters of the index, every weak key present, single spaces, no strict alternation of three or more; words part contains a weak key in every word. Existing `generateExercise` tests unchanged.
- `tests/e2e/typing.test.mjs`: no adaptive tile on a fresh start; after importing v2 progress with `dk` passed and weak `k` stats the tile shows „k“; playing it shows the title „Schwachstellen · k“, „Geübt: k“, no stars, no „Nächste Übung“; `totalKeystrokes` grows while `exercises` stay unchanged (read `localStorage`); Escape returns to the overview; no console errors.

## 5. Docs
- `docs/architecture/overview.md`: `key-stats.js`, adaptive flow, `keys` in progress, `doneIndex`.
- `docs/glossary.md`: replace the row „Adaptive Übung“ (`generateAdaptiveExercise`, `#adaptive-tile`, „Schwachstellen üben“); add Schwachstelle (`weakestKeys`), Tastenstatistik (`keys`, `updateKeyStats`).
- `docs/decisions/`: assumption file for implementation details, if any.
- `docs/status.md`: M7 done; all planned milestones done, later stages need planning.

## 6. Acceptance
- [x] `npm run check` green
- [x] Checked in the running app: tile appears after mistakes, adaptive exercise contains the weak keys, result page without stars, Escape to the overview; both themes
- [x] Docs and `docs/status.md` updated in the same commit
