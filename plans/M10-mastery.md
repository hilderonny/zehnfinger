# M10: Mastery – „Gemeistert“ beside „Geschafft“

> Rule and wording: decision 0047. Approved mockups: `plans/M10-mockups/` (1 planet, 2 result with a counted run, 3 result on mastery, 4 result with a run that did not count, 5 badge showcase; light and dark; generator `mockup.mjs` with the CSS used). Match them.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0019, 0020, 0024, 0034, 0045, 0047. `docs/architecture/overview.md`, `docs/architecture/star-map.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/progress.js`, `app/src/rewards.js`, `app/src/result-view.js`, `app/src/star-map-view.js`, `app/src/main.js`, `app/index.html` (only if the result title needs an id change), `app/styles.css`, `app/sw.js`, `tests/unit/progress.test.mjs`, `tests/unit/rewards.test.mjs`, `tests/unit/save-state.test.mjs` (if it lists entry fields), `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`, `docs/spec.md`, `README.md` (if it lists features).
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Rule | An exercise is **gemeistert** after 5 Meister-Läufe. A Meister-Lauf is a course run with 0 errors and at least 60 Anschläge/Min. (owner). |
| Counting | Total over time, not in a row; a run that does not count resets nothing; no date or time-gap rule. Count stops at 5; nothing expires (0019). |
| Not counted | Adaptive runs, games. Runs before M10 (no speed per run stored): every exercise starts at 0. |
| Unlock | Unchanged: „geschafft“ at 90 % (0018). Mastery unlocks nothing. |
| Old „Gemeistert“ | The once-error-free mark of 0020 is renamed „Fehlerfrei“: tooltip „Fehlerfrei“ or „Fehlerfrei · im 4. Versuch“; its 🏅 stays on stations that are not mastered. |
| Badge rename | „Grundreihe gemeistert“ (`home-row`) becomes „Grundreihe geschafft“ (owner); id unchanged. Also in `docs/spec.md`. |
| Symbol | 🏆 (👑 is taken by „Alle Sterne“). |
| Planet | Mastered station: gold fill (`.space-station.done.mastered`, `--space-gold`), 🏆 at its top left (`.stage-trophy`) instead of 🏅, status line `.stage-master` „Gemeistert“ below the stars. 1–4 runs: `.stage-master` „🏆 n/5“. 0 runs: nothing (mockup 1). |
| Heads | Planet and system summary append „ · 🏆 n gemeistert“ when n > 0. Star map unchanged. |
| Result | Counted, not yet 5: first praise line „🏆 Meister-Lauf n von 5“ (bold). Run that reaches 5: title „Gemeistert!“, message „Diese Übung sitzt. Du hast sie 5-mal fehlerfrei und flink getippt.“, praise „🏆 Übung gemeistert“ before badge lines (mockups 2, 3). Not counted, accuracy ≥ 90 %, not mastered: last praise line, normal weight: „Meister-Lauf: fehlerfrei und ab 60 Anschlägen/Min.“, plus „ (bisher n von 5)“ when n > 0 (mockup 4). Already mastered or adaptive: no mastery line. |
| Badges | New row after „Sternenhimmel“: 🏆 Meisterlich (10), 🎖️ Großmeister (25), 🧙 Tastenzauberer (50), how-to „Meistere n verschiedene Übungen.“; progress bar per 0045. 28 badges. |
| Data | Per exercise optional `masterRuns` (integer 0–5); missing → 0; other value → entry invalid like other fields. Version stays 2; export/import carries it. |

## 2. Target state
`progress.js`:
```js
export const MASTER_RUNS = 5;
export const MASTER_SPEED = 60;
/** @property {number} masterRuns Meister-Läufe so far, 0..MASTER_RUNS (decision 0047). */  // in LessonProgress
export const isMasterRun = ({ speed, errorCount }) => errorCount === 0 && speed >= MASTER_SPEED;
export const isMastered = (lesson) => (lesson?.masterRuns ?? 0) >= MASTER_RUNS;
```
`recordResult` sets `masterRuns: Math.min(MASTER_RUNS, (previous?.masterRuns ?? 0) + (isMasterRun(result) ? 1 : 0))` (needs `speed` and `errorCount`, already passed). `readLesson` accepts and defaults it. `worldSummary`/`lessonSummary` return `{done, total, stars, mastered}`.

`rewards.js`: `masteryText` → `perfectText` (texts above). `resultPraise` gains `masterRun: number|null` (new count when this run counted, else null), `mastered: boolean` (this run reached 5), `masterHint: number|null` (count so far when the hint line shows, else null). Badges `mastered-10/25/50`, count = mastered exercises.

## 3. Steps
1. `progress.js`: constants, `masterRuns` in record, read, summaries.
2. `rewards.js`: `perfectText`, praise fields, three badges.
3. `result-view.js`: title, message and praise lines per the table.
4. `star-map-view.js`: gold station, 🏆, `.stage-master`, heads. `styles.css`: `.mastered`, `.stage-trophy`, `.stage-master`, `.master-line`, gold token in light and dark.
5. `main.js`: nothing beyond passing the praise (check).
6. `sw.js`: bump `CACHE`.
7. Docs (section 5).

## 4. Tests
- `progress.test.mjs`: Meister-Lauf at 60 counts, 59 or 1 error does not; count caps at 5; non-counted run keeps the count; missing `masterRuns` reads as 0; 6, −1, 1.5 or a string → invalid; summaries count mastered.
- `rewards.test.mjs`: `perfectText` three cases; `resultPraise` `masterRun`/`mastered`/`masterHint` for counted, fifth, not counted with 0 and with 3, failed run (no hint), already mastered (all null/false); new badges earned at 10/25/50; badge count 28.
- e2e: progress with `masterRuns: 4` on the first exercise; type it without errors → title „Gemeistert!“; back on the planet the station shows „Gemeistert“ and the head „🏆 1 gemeistert“.

## 5. Docs
`docs/glossary.md` (Gemeistert → `isMastered`, Meister-Lauf → `isMasterRun`, Fehlerfrei → `perfectText`), `docs/architecture/overview.md` (`progress.js`, `rewards.js` lines; 28 badges), `docs/spec.md` (Belohnungen: Meisterung, „Fehlerfrei“-Markierung), `README.md` if it lists features, `docs/status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app (light and dark), matches the mockups
- [ ] Docs and `docs/status.md` updated in the same commit
