# M6a: Course in worlds with stages

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0017, 0018, 0020, 0024, 0028, 0031. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/lessons.js`, `text-generator.js`, `progress.js`, `rewards.js`, `save-state.js`, `layout.js`, `lesson-overview-view.js`, `result-view.js`, `main.js`, new `app/src/world-view.js`, `app/index.html`, `app/styles.css`, `app/sw.js`, `tests/unit/*`, `tests/e2e/typing.test.mjs`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Course | Worlds, lessons and stages exactly as in 0031 (table in section 2). |
| Movement | One Bewegung exercise per new key; finger returns to its home key (0028). |
| Zeigen | Card, not typed, never blocks; opens with the first Bewegung stage; „Los geht's“ starts it; shown automatically when that stage has no entry yet. |
| Worlds | A world opens with its first exercise; tile shows „x/y geschafft“ and the star sum; locked worlds as 🔒 tiles. |
| Navigation | „Nächste Übung“ crosses worlds; Escape: exercise/result → world → overview. |
| Migration | Old lesson → Wörter stage (or single exercise) of the first new lesson with one of its keys; merge; open rule of 0031. |
| Badges | Count exercises; „Grundreihe gemeistert“ = world 1 done; „Kurs abgeschlossen“ = all exercises done. |
| Ghost fingers | Not in M6a (M6b). |

## 2. Target state
**Course (`lessons.js`, pure):**
```js
/** @typedef {'drill'|'move'|'new'|'combo'|'words'} ExerciseKind */
/** @typedef {{id: string, kind: ExerciseKind, keys: string[], label: string, worldIndex: number, lessonId: string}} Exercise */
/** @typedef {{id: string, title: string, intro: boolean, exercises: Exercise[]}} Lesson */
/** @typedef {{id: string, name: string, lessons: Lesson[]}} World */
export const WORLDS; export const EXERCISES; // flat, course order
export function learnedChars(exerciseIndex); // union of keys of exercises 0..index, space, and for capitals also their lowercase
export function exerciseTitle(exercise); // e.g. „Obere Reihe · e i · Bewegung e“, drill: „Grundreihe · f j“
```
`keys`: drill = keys drilled; move = `[key]`; new/combo/words = the lesson's new keys. Ids `<lesson>-move-1`, `-move-2`, …, `<lesson>-new`, `-combo`, `-words`. Labels: „Bewegung <key>“ (Shift: „Bewegung ⇧“), „Neue Tasten“, „Kombination“, „Wörter“; drill label = its keys.

| World (`id`, name) | Lessons (`id`: keys → exercises) |
|---|---|
| `w1` Grundreihe | drills `fj` f j · `dk` d k · `fjdk` f j d k · `sl` s l · `fjdksl` f j d k s l · `ao` a ö · `home` a s d f j k l ö |
| `w2` Zeigefinger-Strecke | `gh` g h: move ×2, new, combo, words |
| `w3` Obere Reihe | `ei`, `ru`, `tz`, `wo`, `qp`: move ×2, new, combo, words each |
| `w4` Untere Reihe | `vm`, `bn`, `cx`: move ×2, new, combo, words · `y`: move, combo, words |
| `w5` Sonderzeichen | `punct` , . -: move ×3, new, combo, words · `umlaut` ä ü ß: move ×3, new, combo, words |
| `w6` Großbuchstaben | `shiftR` capitals of left-hand letters (QWERTASDFGYXCVB): move, new, combo · `shiftL` capitals of right-hand letters (ZUIOPÜHJKLÖNM): move, new, combo · `caps-mix`: combo of all capitals · `caps-words`: words |

`intro: true` for every lesson outside w1, except `caps-mix`, `caps-words`. Home key per finger: new `HOME_KEY` in `layout.js` (leftPinky `a` … rightPinky `ö`; thumbs none).

**Texts (`text-generator.js`, ≤ 80 chars, single spaces, only `learnedChars`):** `generateExercise(exerciseIndex, random)` dispatches by kind:
- drill: as today (each key three times, random drills, then words if ≥ 10, else drills).
- move: tokens of 3–5 chars that start and end with the key's home key and contain the key, e.g. `fgf`, `fggf`, `fgfgf`. Shift: `aAa`, `aAAa` with letters of the home row of that hand.
- new: groups of 2–5 random new keys, never a strict two-key alternation (`ghgh`), never the same group twice in a row.
- combo: groups of 3–5 learned characters, each with at least one new key at a random position.
- words: words from `learnedChars`; while ≥ 5 contain a new key, 70 % of picks come from those; fewer than 10 words → combo. `punct`: after about every third word a `,` or `.`, or `-` joining two words. Shift lessons: words in caps-words only.

**Hints (`layout.js`):** `moveHint(key)` → „Mittelfinger von d nach e – und zurück auf d. Die anderen Finger bleiben liegen.“; for capitals „Kleiner Finger rechts drückt ⇧, Ringfinger tippt a – dann beide zurück.“ (finger names from `FINGER_LABEL`). Shown in new `#stage-hint` on move exercises and on the card.

**Progress (`progress.js`):** `{version: 2, totalKeystrokes, exercises: Record<exerciseId, LessonProgress>}` (entry shape unchanged). `readProgress` accepts version 1 and migrates: `l01→fj, l02→dk, l03→sl, l04→ao, l05→gh-words, l06→ei-words, l07→ru-words, l08→tz-words, l09→wo-words, l10→qp-words, l11→cx-words, l12→vm-words, l13→cx-words, l14→y-words, l15→bn-words, l16→umlaut-words, l17→caps-words`. Merge (only l11+l13): best values and stars max, attempts sum, `everFailed` or, `perfectAtAttempt` of l11 else l13, `lastErrorCount` of l13. `isUnlocked(progress, i)`: `i === 0` or previous passed (≥ 0.9) or any exercise ≥ i has an entry. `isDone(progress, i)`: exercise i passed or any later exercise passed. `worldUnlocked`, `worldSummary(progress, w) → {done, total, stars}`. Storage key stays `zehnfinger.progress`; save files of version 1 import.

**Rewards:** `passed` → `isDone`; home-row = all of w1 done; course = last exercise done; texts „Lektion“ → „Übung“ (e.g. „Schaffe die Welt Grundreihe mit mindestens 90 %.“, „Schaffe alle Übungen mit mindestens 90 %.“, „Schaffe das in 5 Übungen.“, „Hol dir 3 Sterne in einer Übung.“). `save-state.js` summary: „Obere Reihe erreicht · 1.234 Anschläge“ (world of the highest open exercise).

**UI:**
- Overview `#lessons` (title „Welten“): six world tiles `.tile[data-world]` with name, „x/y geschafft“, star sum; locked → disabled „🔒 Gesperrt“. Click → world screen.
- New screen `world` (`#world`, `world-view.js`): world name, „Übersicht“ button, one row per lesson: title, then stage buttons `[data-exercise]` (Zeigen first if `intro`); each shows label, stars or „🔒“; locked disabled. Zeigen is open when the first move stage is.
- `<dialog id="intro">`: lesson title, one `moveHint` line per move key, „Los geht's“ (starts the first move stage), „Schließen“.
- Exercise title `exerciseTitle`; result button „Nächste Übung“, messages „Nächste Übung freigeschaltet!“ / „Du hast alle Übungen geschafft!“. `main.js` tracks `exerciseIndex`; Escape/„Übersicht“ from exercise and result go to the world of the exercise.
- `app/sw.js`: add `world-view.js`, bump `CACHE`.

## 3. Steps
1. `layout.js` (`HOME_KEY`, `moveHint`), `lessons.js`.
2. `text-generator.js`.
3. `progress.js` (v2, migration, rules), `rewards.js`, `save-state.js`.
4. Views, `main.js`, `index.html`, `styles.css`, `sw.js`.
5. Tests, docs.

## 4. Tests
- `lessons.test.mjs`: 6 worlds; exercise counts per world 7/5/25/18/12/8 (75); ids unique; every letter and äöüß,.- has exactly one move exercise or first appears in a w1 drill; capitals only in w6; one move exercise per new key; `learnedChars` monotonic.
- `text-generator.test.mjs` (several seeds, every exercise): ≤ 80 chars, ≥ 40, only learned chars, single spaces; move tokens start and end with the home key; new groups contain no strict alternation; every combo group has a new key; words exercises use words when ≥ 10 exist.
- `layout.test.mjs`: `HOME_KEY` for all 8 fingers; `moveHint('e')`, `moveHint('A')`.
- `progress.test.mjs`: v1 → v2 migration incl. l11+l13 merge; v1 save file with all 17 passed → last exercise done; open rule (previous passed, later entry); `isDone`; invalid v2 data → null.
- `rewards.test.mjs`, `save-state.test.mjs`: adapted to exercises and new texts.
- e2e: overview shows 6 worlds, only Grundreihe open; world screen shows `fj` open, `dk` locked; playing `fj` opens `dk` and survives reload; Escape from exercise → world → overview; importing a v1 file with l01–l05 passed opens `gh-move-1`, first opening shows the card, „Los geht's“ starts it with the hint; „Nächste Übung“ from `home` goes to world 2; certificate after course; no console errors. Existing tests adapted.

## 5. Docs
`docs/architecture/overview.md` (modules, screens, progress v2), `docs/glossary.md` (Welt `WORLDS`, Stufe `ExerciseKind`, Bewegung, Zeigen/Erklärkarte `#intro`; Lektion row updated), `docs/spec.md` only if wording conflicts, `docs/status.md` (M6a done, next M6b).

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app: worlds, path, card, migration of an old save file; both themes
- [ ] Docs and `docs/status.md` updated in the same commit
