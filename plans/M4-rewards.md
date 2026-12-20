# M4: Rewards – stars, badges, records, perseverance, break hint, certificate

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0018, 0019, 0020, 0022, 0024. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: `app/src/progress.js`, `app/src/main.js`, `app/src/lesson-overview-view.js`, `app/src/result-view.js`, `app/index.html`, `app/styles.css`, `app/sw.js`, new modules below, `tests/unit/*`, `tests/e2e/typing.test.mjs`, `docs/glossary.md`, `docs/architecture/overview.md`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Principles | 0019 and 0020 apply: reward skill, no streaks, no secret or random rewards, never attempt counts as a goal. |
| Scope | Everything in one milestone; no split (0024). |
| Stars | Per attempt: 1 from accuracy 0.9; 2 from 0.95 and 3 from 0.98, each with speed ≥ 20 in the same attempt. Lesson keeps the best (`stars`) (0024). |
| Records | „Neuer Rekord!“ from the 2nd attempt of a lesson when speed or accuracy beats that lesson's previous best (0024). |
| Break hint | Time from opening the app; ≥ 5 min without keydown resets it. From 15 min on the next result page shows „Zeit für eine Pause!“ with a loosening exercise; then the time restarts (0024). |
| Badges | Shown in a showcase with how-to text for unearned ones; derived from progress, so they count retroactively (0019, 0020). Each has an emoji icon (no image files). |
| Certificate | „Zehnfinger-Diplom“ after the course; name typed only for printing, never stored (0019). |

## 2. Target state
**Progress** (`progress.js`, still `version: 1`): `LessonProgress` gains `stars: 0|1|2|3` (max over attempts). `readProgress` accepts entries without `stars` and fills `starsFor({accuracy: bestAccuracy, speed: bestSpeed})`; other fields stay strict.

**Pure `rewards.js`:**
- `STAR_SPEED = 20`; `starsFor({accuracy, speed}) → 0..3`.
- `BADGES: {id, icon, name, howTo, earned(progress) → boolean}[]`, in this order:
  | id | icon | name | howTo |
  |---|---|---|---|
  | `home-row` | 🏠 | Grundreihe gemeistert | Schaffe Lektion 4 mit mindestens 90 %. |
  | `course` | 🎓 | Kurs abgeschlossen | Schaffe alle 17 Lektionen mit mindestens 90 %. |
  | `perfect` | ✨ | Fehlerfrei | Tippe eine Übung ohne Fehler. |
  | `three-stars` | ⭐ | Dreifach-Stern | Hol dir 3 Sterne in einer Lektion. |
  | `speed-60` | 🐇 | Flinke Finger | Tippe 60 Anschläge pro Minute. |
  | `speed-100` | 🐆 | Schnelle Finger | Tippe 100 Anschläge pro Minute. |
  | `speed-150` | ⚡ | Blitzfinger | Tippe 150 Anschläge pro Minute. |
  | `keys-1000` | 🥉 | 1.000 Anschläge | Tippe insgesamt 1.000 Anschläge. |
  | `keys-10000` | 🥈 | 10.000 Anschläge | Tippe insgesamt 10.000 Anschläge. |
  | `keys-50000` | 🥇 | 50.000 Anschläge | Tippe insgesamt 50.000 Anschläge. |
  | `persevere-1` | 💪 | Drangeblieben | Mach eine Lektion fehlerfrei, nachdem du dort Fehler hattest. |
  | `persevere-5` | 🧗 | Nicht aufgegeben | Schaffe das in 5 Lektionen. |
  | `persevere-10` | 🛡️ | Eiserner Wille | Schaffe das in 10 Lektionen. |
  Speed counts a lesson's `bestSpeed` only if its `bestAccuracy ≥ 0.9`. Perseverance counts lessons with `perfectAtAttempt > 1`.
- `earnedBadgeIds(progress) → string[]`.
- `masteryText(lesson) → string|null`: `perfectAtAttempt === 1` → „Gemeistert“; `> 1` → „Gemeistert · im 4. Versuch fehlerfrei“; else null.
- `resultPraise(before: LessonProgress|undefined, result: {accuracy, speed, errorCount}) → {stars, record: boolean, fewerErrors: number, comeback: boolean}`: `fewerErrors` = `before.lastErrorCount − errorCount` if positive, else 0; `comeback` = before had `bestAccuracy < 0.9` and `everFailed` and now accuracy ≥ 0.9.

**Pure `break-timer.js`:** `BREAK_AFTER_MS = 900000`, `IDLE_RESET_MS = 300000`; `createBreakTimer(time) → {start, last}`; `noteActivity(timer, time)` (restarts when `time − last ≥ IDLE_RESET_MS`); `breakDue(timer, time) → boolean`. Times from `performance.now()`/`event.timeStamp`.

**UI (German texts exactly):**
- Lesson tiles: stars as „★★☆“ (`aria-label` „2 von 3 Sternen“), and `masteryText` if any.
- Result page: stars of the attempt; „Neuer Rekord!“; „3 Fehler weniger als beim letzten Mal!“ (1 → „1 Fehler weniger …“); „Geschafft – du bist drangeblieben!“ instead of „Nächste Lektion freigeschaltet!“ on a comeback; „Neues Abzeichen: Flinke Finger“ per newly earned badge (diff of `earnedBadgeIds` before/after); break box „Zeit für eine Pause!“ with „Steh kurz auf, schüttle die Hände aus, kreise die Schultern und schau aus dem Fenster in die Ferne.“
- Header button „Abzeichen“ → screen `badges`: grid of all `BADGES` (4 columns on wide screens). Earned: accent border, coloured icon (2.5rem, `aria-hidden`), name in accent colour, „✓ Geschafft“. Unearned: dashed `--border` border, icon `filter: grayscale(1); opacity: .35`, muted name, `howTo`. Escape/„Übersicht“ back. „Neues Abzeichen“ on the result page shows the icon too.
- Overview: button „Urkunde“ visible once `course` is earned → screen `certificate`: name input (`autocomplete="off"`, not stored), preview „Zehnfinger-Diplom · <Name> hat den Zehnfinger-Kurs geschafft. · <Datum> · Bestes Tempo: N Anschläge/Min.“, button „Drucken“ (`window.print()`), „Übersicht“. Print CSS shows only the certificate.
- Typing keydown is ignored on all screens except `exercise` (the name input must receive keys).

## 3. Steps
1. `rewards.js`, `break-timer.js`; `stars` in `progress.js` (`recordResult`, `readProgress`).
2. Overview tiles, result page, `badges-view.js`, `certificate-view.js`.
3. `index.html`, `styles.css` (stars, badge grid, break box, certificate, `@media print`), `main.js` (screens `badges`, `certificate`, break timer).
4. `app/sw.js`: update `ASSETS`, bump `CACHE`.
5. Tests (section 4), docs (section 5).

## 4. Tests
- `rewards.test.mjs`: `starsFor` boundaries (0.89/0.9, 0.95 with speed 19/20, 0.98); every badge has a non-empty icon; every badge `earned` false for empty progress and true for a crafted progress; speed badge ignores lessons below 0.9; perseverance counts `perfectAtAttempt > 1` only; `masteryText` three cases; `resultPraise` first attempt (no record), record by speed and by accuracy, fewer errors, comeback.
- `break-timer.test.mjs`: not due at 14:59, due at 15:00; a 5-min gap restarts; 4:59 gap does not.
- `progress.test.mjs`: `stars` kept at the maximum; old entry without `stars` reads with derived stars; invalid `stars` value → null.
- `tests/e2e/typing.test.mjs`: after lesson 1 the tile shows stars and the result page shows stars; showcase lists 13 badges with the earned ones marked (import a crafted progress); „Urkunde“ hidden before the course and visible after importing a finished course; name typed into the input appears in the preview and is not in `localStorage`; break hint appears on the result page when the clock is advanced (`page.clock` or an injected start time via `addInitScript`); no console errors.

## 5. Docs
- `docs/architecture/overview.md`: new modules, screens `badges` and `certificate`, print CSS.
- `docs/glossary.md`: Stern, Abzeichen, Vitrine, Rekord, Gemeistert, Pausen-Hinweis, Urkunde with identifiers.
- `docs/status.md`: M4 done.
- `README.md`: add a line on stars, badges and the certificate.

## 6. Acceptance
- [x] `npm run check` green
- [x] Checked in the running app: stars on tiles and result, showcase, record and improvement messages, break hint, certificate print preview; both themes
- [x] Docs and `docs/status.md` updated in the same commit
