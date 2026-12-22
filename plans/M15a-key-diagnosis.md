# M15a: Key diagnosis – page „Meine Tasten“

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`, then 0026, 0046, 0057; `docs/architecture/overview.md`, `testing.md`.
2. Affected files: `app/src/typing-session.js`, `progress.js`, `main.js`, `layout.js` (read only), `keyboard-view.js`, `index.html`, `styles.css`, `sw.js`; new `app/src/key-diagnosis.js`, `app/src/diagnosis-view.js`; tests in `tests/unit/`, `tests/e2e/typing.test.mjs`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Scope | M15a only: record data and show „Meine Tasten“. „Schwachstellen üben“ stays unchanged (M15b). |
| Mockups | `plans/M15-mockups/1-fehler-*`, `2-tempo-*`, `3-taste-*` are binding for layout, texts and colours (owner approved). Values in them are examples. |
| Entry | Header button „Meine Tasten“ before „Abzeichen“; screen with „Übersicht“ back button; Escape goes back. |
| Which runs | New data only from `finishExercise` (course, adaptive, Wissenstexte). Games unchanged. |
| Timing | Time of position p = time of the correct keystroke at p − time of the correct keystroke at p−1. Not timed: p = 0, gap > 2000 ms, p has an error. |
| Decay | All new values ×0.9 per recorded run (KEY_DECAY of 0026). Entries with hits < 0.5 are dropped to bound storage. |
| Visibility | A key, pair, finger or movement is shown once it has ≥ 20 weighted hits (MIN_HITS); else grey / left out. |
| Display | Colours instead of numbers; exact values in the key popup and as percentages/ms in the pair list. Switch „Fehler“ / „Tempo“, default „Fehler“, not stored. |
| Old data | New field starts empty; old save files import unchanged; format version stays 2 (0046). |

## 2. Target state
**Session** (`typing-session.js`): new field `strokes: {position: number, key: string, time: number}[]` – every keystroke, in order (wrong ones too). Existing fields unchanged.

**Progress**: optional field `diagnosis` (missing → empty):
```js
diagnosis: {
  keys:  { [char]: { timed: number, ms: number, wrong: { [pressedChar]: number } } },
  pairs: { [prev + char]: { hits: number, errors: number, timed: number, ms: number } },
  capitals: { hits: number, errors: number, timed: number, ms: number },
}
```
Chars are lowercase letters/punctuation of `STAT_KEYS`; pairs skip any space; `ms` is the weighted sum (mean = ms / timed). `wrong` counts only the first wrong key per position, lowercased.

**`key-diagnosis.js`** (pure, no DOM):
- `updateDiagnosis(diagnosis, text, strokes)` → new diagnosis (decay, add run).
- `fingerStats(keys, diagnosis)` → per finger `{hits, errors, timed, ms}` via `FINGER_OF_KEY`.
- `movementStats(diagnosis)` → for `home`, `upper`, `lower`, `sameFinger`, `handChange`, `capitals`: summed pair values. Target row of the second char via `KEY_ROWS` (row 1 upper, 2 home, 3 lower); `sameFinger` = same finger, different key; `handChange` = fingers on different hands. A pair can count for several.
- `rating(value, average)` → `'super'` (≤ 1.1×), `'geht so'` (≤ 1.5×), `'üben'`; value is error rate or mean ms, average over all timed/hit data.
- `heat(mode, value, average)` → 0..1: errors `min(1, rate / 0.15)`; tempo `clamp((ms / average − 0.8) / 0.8)`.
- `hardestPairs(diagnosis, mode, n = 5)`.
- `weaknessSentences(keys, diagnosis, mode)` → up to 2 German sentences, templates as in the mockups: errors – top confusion („Statt e drückst du oft w. Das e gehört zum linken Mittelfinger, das w zum Ringfinger daneben.“; same finger: „… beide gehören zum …“) and the worst pair with a movement reason (same finger: „derselbe Zeigefinger muss schnell nach oben/unten“; else „die Bewegung vom f zum t braucht noch Übung“); tempo – slowest movement with its two slowest keys and the slowest pair compared with the same key doubled if known. Finger names from `FINGER_LABEL`. Nothing known → „Tippe noch ein paar Übungen, dann siehst du hier, was dir schwerfällt.“

**`diagnosis-view.js`** (DOM): renders the screen like the mockups, reusing `renderKeyboard` and setting key backgrounds from `heat` (HSL 130→5, lightness from a CSS variable per theme). Hands as inline SVG. Clicking a key opens the popup („Taste e · linker Mittelfinger“, „11 von 100 Anschlägen falsch · im Schnitt 230 ms“, „Oft stattdessen gedrückt: …“, „Schwer davor: … · schwer danach: …“); click elsewhere or Escape closes it.

## 3. Steps
1. Session strokes + tests.
2. `key-diagnosis.js` + unit tests.
3. Progress: `recordKeyStats` also updates `diagnosis` when strokes are given (games pass none); `readDiagnosis` validation (unknown chars, negatives, errors > hits → invalid file like `readKeys`); export/import round trip.
4. Screen in `index.html`, CSS, `diagnosis-view.js`, header button and navigation in `main.js`; add new modules to `sw.js`.
5. Check light and dark in the running app against the mockups (screenshot with seeded progress).
6. Docs, `/close-session`.

## 4. Tests
- `typing-session`: strokes logged for right and wrong keys.
- `key-diagnosis`: timing rule (2 s gap, error position, p = 0); pairs skip spaces; capitals; first wrong key only; decay and pruning; finger and movement classification (`ft` sameFinger+upper, `fj` handChange+home, `xy` lower); rating thresholds; sentence templates incl. empty state.
- `progress`: old file without `diagnosis` imports; invalid `diagnosis` rejected; round trip.
- e2e: type an exercise with one error, open „Meine Tasten“, toggle „Tempo“, click a key → popup shows.

## 5. Docs
New `docs/architecture/key-diagnosis.md` (+ index row); `overview.md` module list; `glossary.md`: Meine Tasten, Tastenfolge (pair), Bewegung (movement), Verwechslung (confusion); `status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app (light and dark) against the mockups
- [ ] Docs and `docs/status.md` updated in the same commit
