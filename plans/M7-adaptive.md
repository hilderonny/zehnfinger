# M7: Adaptive practice of weak keys

> Planned before M5/M6 (decision 0029). Before implementing, adapt lesson indices, `practiceChars` and the overview tile to the course structure of M6.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0009, 0017, 0019, 0024, 0026. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/progress.js`, `app/src/text-generator.js`, `app/src/main.js`, `app/src/lesson-overview-view.js`, `app/src/result-view.js`, `app/index.html`, `app/styles.css`, `app/sw.js`, new `app/src/key-stats.js`, `tests/unit/*`, `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Measuring | Per key: weighted keystrokes and errors; after each exercise old values × 0.9; ranked by error rate; a key counts from 20 weighted keystrokes (0026). |
| Start | Tile „Schwachstellen üben“ above the lesson tiles with up to 3 weakest keys of unlocked lessons, only keys with errors; hidden while there are none (0026). |
| Credit | Counts for `totalKeystrokes` and key statistics; no stars, records, unlocking, lesson attempts. Result shows accuracy, speed, „Geübt: k ö g“ (0026). |
| Text | Like a lesson: ≤ 80 chars, drills of the weak keys, then words containing a weak key from all learned characters; fewer than 10 such words → drills only (0026). |

## 2. Target state
**Progress** (`progress.js`, still `version: 1`): optional `keys: Record<string, {hits: number, errors: number}>` (numbers ≥ 0, `errors ≤ hits`, key = one lowercase layout character, never space). Missing → `{}`; invalid → `readProgress` returns null. New `recordKeyStats(progress, text, errorPositions) → Progress` and `recordPractice(progress, textLength) → Progress` (adds to `totalKeystrokes` only). Lessons call `recordResult` and `recordKeyStats`; adaptive exercises call `recordPractice` and `recordKeyStats`.

**Pure `key-stats.js`:** `KEY_DECAY = 0.9`, `MIN_HITS = 20`, `WEAK_KEY_COUNT = 3`.
- `updateKeyStats(keys, text, errorPositions) → keys`: multiply every existing entry by `KEY_DECAY`, then for every character of `text` except space add 1 hit to `char.toLowerCase()` and 1 error if its position is in `errorPositions` (capitals count for their letter). Immutable.
- `weakestKeys(keys, allowed: Set<string>) → string[]`: keys in `allowed` with `hits ≥ MIN_HITS` and `errors > 0`, sorted by `errors / hits` descending, ties by key (`localeCompare('de')`), first `WEAK_KEY_COUNT`.
- `practiceChars(progress) → Set<string>`: lowercase non-space chars of `learnedChars` of the highest unlocked lesson (`isUnlocked`).

**`text-generator.js`:** extract the shared builder; `generateAdaptiveExercise(weakKeys, lessonIndex, random)` with drills of `weakKeys` (each three times first, like lessons) and words from `wordsForLesson(lessonIndex)` that contain a weak key (case-insensitive). `generateExercise` output for a given seed may change; its tests must stay green.

**UI:**
- Overview: tile `#adaptive-tile` (button, accent style, spans the full grid width) „Schwachstellen üben“ with the weak keys as `<kbd>`; above the lessons heading; hidden when `weakestKeys` is empty.
- Exercise title „Schwachstellen · k ö g“. Result page for adaptive runs: no stars, no record/fewer-errors/comeback lines, message „Geübt: k ö g“, „Nächste Lektion“ hidden; new badges and break hint as for lessons. „Nochmal“ starts a new adaptive exercise with freshly computed weak keys (if none are left: back to the overview).
- `main.js` keeps `current = {kind: 'lesson', index} | {kind: 'adaptive', keys}`.

## 3. Steps
1. `key-stats.js`; `keys`, `recordKeyStats`, `recordPractice` in `progress.js`.
2. `text-generator.js` refactor and `generateAdaptiveExercise`.
3. Overview tile, result page, `main.js`, `index.html`, `styles.css`.
4. `app/sw.js`: update `ASSETS`, bump `CACHE`.
5. Tests (section 4), docs (section 5).

## 4. Tests
- `key-stats.test.mjs`: hits and errors counted per character, space ignored, capitals count for the letter; decay applied before adding; input not mutated; `weakestKeys` ignores keys below 20 hits, without errors and outside `allowed`, sorts by rate, returns at most 3; `practiceChars` for empty progress is `f j` and grows with unlocked lessons.
- `progress.test.mjs`: `recordPractice` adds keystrokes and leaves lessons untouched; `recordKeyStats` stores stats; old data without `keys` reads with `{}`; invalid `keys` (errors > hits, negative, space key, two-char key) → null.
- `text-generator.test.mjs`: adaptive text for several seeds and weak-key sets: 40–80 chars, only learned chars of the lesson index, every weak key present, single spaces; words in the second half contain a weak key.
- `tests/e2e/typing.test.mjs`: no adaptive tile on a fresh start; after importing progress with weak `k` stats (lesson 2 unlocked) the tile shows „k“; playing it shows „Geübt: k“, no stars, and `totalKeystrokes` grows while lesson attempts stay unchanged (read `localStorage`); no console errors.

## 5. Docs
- `docs/architecture/overview.md`: `key-stats.js`, adaptive flow, `keys` in progress.
- `docs/glossary.md`: Adaptive Übung (`generateAdaptiveExercise`, „Schwachstellen üben“), Schwachstelle (`weakestKeys`), Tastenstatistik (`keys`).
- `docs/status.md`: M7 done; all planned milestones done, later stages need planning.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app: tile appears after mistakes, adaptive exercise contains the weak keys, result page without stars; both themes
- [ ] Docs and `docs/status.md` updated in the same commit
