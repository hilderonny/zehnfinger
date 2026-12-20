# M2: Lesson course – lessons, generated texts, scoring, progress, unlock

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0009, 0012, 0016, 0017, 0018, 0019, 0020. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/*`, `app/index.html`, `app/styles.css`, `app/sw.js`, `tests/unit/*`, `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Lesson order | 17 lessons, new keys: `f j` · `d k` · `s l` · `a ö` · `g h` · `e i` · `r u` · `t z` · `w o` · `q p` · `c ,` · `v m` · `x .` · `y -` · `b n` · `ä ü ß` · Shift (capital letters). Space is known from lesson 1. Digits and other symbols later (0017). |
| Capital letters | Word list in correct spelling; a word is used only when all its characters are learned, so nouns appear after the Shift lesson. Shift is pressed with the pinky of the opposite hand (0017). |
| Exercise | About 80 characters (≤ 80, whole tokens, single spaces). First half drills of the new keys (e.g. `fff jjj fj jf`), second half words with all learned keys; fewer than 10 candidate words → drills only. Newly generated on every start (0017). |
| Screens | Lesson overview as tiles (new keys, lock while locked, best result); exercise; result page with accuracy and keystrokes per minute and „Nächste Lektion freigeschaltet!“ (≥ 90 %) or „Noch einmal üben?“. Posture hint stays as in 0016. |
| Total keystrokes | Progress also counts `totalKeystrokes` (text length added per completed exercise), so M4 can award amount badges retroactively (0019). |
| Perseverance data | Per lesson also `perfectAtAttempt: number|null` (attempt number of the first error-free run), `lastErrorCount: number`, `everFailed: boolean` (an attempt below 0.9), so M4 can reward perseverance retroactively (0020). |
| Speed | Time from the first keystroke to the last correct one; speed = text length / minutes (each character one keystroke). Accuracy = text length / (text length + error count). Unlock needs accuracy ≥ 0.9 only (0018). |

## 2. Target state
The app opens (after the posture hint) on the lesson overview. Lesson 1 is open, others locked. A lesson tile starts a generated exercise; „Übersicht“ (button, also Escape) returns. After the last character the result page shows „Genauigkeit: 95 %“ and „Tempo: 84 Anschläge/Min.“; buttons „Nochmal“, „Nächste Lektion“ (only when unlocked), „Übersicht“. Progress survives reloads.

Pure modules (no DOM; randomness and time injected):
- `layout.js`: add `'ShiftLeft'` at the start and `'ShiftRight'` at the end of row 3 of `KEY_ROWS` (pinkies); `keysForChar(char) → string[]` (`'F'` → `['f', 'ShiftRight']`, `'J'` → `['j', 'ShiftLeft']`, `'f'` → `['f']`); `keysOfText` uses it. Shift keys get the finger colour like other keys; the hint for a capital reads e.g. „Großes F: rechter kleiner Finger hält Umschalt, linker Zeigefinger tippt“.
- `lessons.js`: `LESSONS: {id: string, newKeys: string[], shift: boolean}[]` (`id` `'l01'`…`'l17'`); `learnedChars(index) → Set<string>` (all new keys up to `index`, space, after the Shift lesson also uppercase letters of learned letters).
- `word-list.js`: `WORDS: string[]`, about 2000 frequent child-friendly German words (2–10 letters, correct spelling, only letters of the layout incl. `äöüß`; no digits, no hyphens).
- `text-generator.js`: `generateExercise(index, random) → string`; `random: () => number` in [0, 1). `createRandom(seed)` (mulberry32) for tests; the UI passes `Math.random`.
- `typing-session.js`: `pressKey(session, key, time)`; session gains `startTime: number|null` (first keystroke) and `endTime: number|null` (completion). Time from `event.timeStamp`.
- `scoring.js`: `scoreSession(session) → {accuracy: number, speed: number}` (accuracy 0..1, speed rounded to whole keystrokes/min; 0 if no time elapsed).
- `progress.js`: `UNLOCK_ACCURACY = 0.9`; `emptyProgress() → {version: 1, totalKeystrokes: 0, lessons: {}}`; `recordResult(progress, lessonId, {accuracy, speed}) → Progress` keeping `{bestAccuracy, bestSpeed, attempts, perfectAtAttempt, lastErrorCount, everFailed}` per lesson and adding the lesson text length to `totalKeystrokes` (immutable; text length and error count are passed in); `isUnlocked(progress, index)` (index 0, or the previous lesson's `bestAccuracy ≥ UNLOCK_ACCURACY`); `parseProgress(json) → Progress` (invalid or other version → `emptyProgress()`). This shape is the M3 export format.

DOM modules: `storage.js` (`loadProgress()`, `saveProgress(progress)`, key `zehnfinger.progress`), `main.js` (screen switching via `document.body.dataset.screen` = `lessons|exercise|result`, keydown, posture, theme), `lesson-overview-view.js`, `result-view.js`, `keyboard-view.js` (unchanged API). Delete `exercise-text.js`.

## 3. Steps
1. `layout.js` Shift keys and `keysForChar`; `lessons.js`.
2. `word-list.js` (write the list; check it with the test in section 4).
3. `text-generator.js`, `scoring.js`, `progress.js`; timing in `typing-session.js`.
4. `storage.js`, views, `index.html`, `styles.css` (tile grid, lock state, result page, Shift key width); `main.js`.
5. `app/sw.js`: update `ASSETS`, bump `CACHE`.
6. Tests (section 4), docs (section 5).

## 4. Tests
- `layout.test.mjs`: Shift keys on the keyboard with pinky fingers; `keysForChar` uses the opposite hand's Shift; `keysOfText('Fa')` contains `ShiftRight`.
- `lessons.test.mjs`: 17 lessons; every letter, `äöüß,.-` introduced exactly once; `learnedChars` grows monotonically; uppercase only from the Shift lesson.
- `word-list.test.mjs`: ≥ 1500 words, no duplicates, 2–10 characters, every character typeable (`keysForChar` known); from lesson 6 (`e i`) on at least 10 usable words per lesson.
- `text-generator.test.mjs`: for every lesson and several seeds: length ≤ 80 and ≥ 40, only `learnedChars`, no double or edge spaces, contains every new key of the lesson (Shift lesson: an uppercase letter); same seed → same text.
- `typing-session.test.mjs`: `startTime` at the first keystroke (also a wrong one), `endTime` at completion.
- `scoring.test.mjs`: accuracy and speed for a known session; zero duration → speed 0.
- `progress.test.mjs`: best values kept, attempts counted, `totalKeystrokes` summed, `perfectAtAttempt` set once at the first error-free attempt and never changed, `lastErrorCount` replaced, `everFailed` sticky, input not mutated; unlock rule at 0.89/0.9; `parseProgress` survives garbage and wrong version.
- `tests/e2e/typing.test.mjs`: overview shows lesson 1 open and lesson 2 locked; play lesson 1 by typing the text read from the page → result page shows accuracy and speed, lesson 2 unlocked, still unlocked after reload; Escape returns to the overview. Keep the posture, theme, keyboard colour and offline tests (adapt to the overview start).

## 5. Docs
- `docs/architecture/overview.md`: modules and screens above; storage key.
- `docs/glossary.md`: Lektion (`LESSONS`, `lessonId`), Großbuchstabe/Umschalttaste (`ShiftLeft`/`ShiftRight`), Ergebnis (`scoreSession`), Fortschritt (`Progress`, `zehnfinger.progress`); fix rows that changed.
- `docs/status.md`: M2 done.

## 6. Acceptance
- [x] `npm run check` green
- [x] Checked in the running app: lesson 1 → result → lesson 2 unlocked → reload keeps it; a later lesson's text contains words; both themes
- [x] Docs and `docs/status.md` updated in the same commit
