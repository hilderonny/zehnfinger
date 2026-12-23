# M17: Combo points – reward finishing a run

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md` (open 0024, 0045, 0048, 0062), `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: new `app/src/combo.js`, `app/src/progress.js`, `app/src/rewards.js`, `app/src/sound.js`, `app/src/result-view.js`, `app/src/main.js`, `app/index.html`, `app/styles.css`, `app/sw.js`, tests in `tests/unit/`, `tests/e2e/`.
3. Baseline: working tree clean, `npm install` done, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Why | Reward finishing a run after an error (0062). |
| Multiplier | Levels ×1, ×2, ×4, ×8. 10 correct characters in a row since the last level change or error raise one level; every wrong keystroke lowers one level and resets that count. |
| Points | Each correct character: 10 × the multiplier in force before that keystroke's raise. |
| Which runs | Course, adaptive and knowledge runs add to the total. Record per course exercise only. Games unchanged. |
| Saving | Only in `finishExercise`; leaving or reloading drops the run's points. |
| Look | Mockups `plans/M17-mockups/*` are binding: ring with `×n` filling towards the next level (full at ×8), run points, „Noch ★★ möglich“, nudge box, header chip `✦ 12.340`, result line `+3.180 Punkte`, badge card. |
| Stars left | Course runs only, while `errorCount > 0`: „Noch ★★ möglich“ with the stars reachable if the rest is typed without error (speed ignored, assumption); hidden when 0. |
| Nudge | At the first error of a run, all kinds: „Weiter! Durchziehen bringt Punkte – der Multiplikator steigt wieder.“; hidden at the next raise or the end of the run. |
| Sound | New tone `combo` (one short high note, ~880 Hz, 0.08 s) at each raise, respecting the sound setting. |
| Header total | `#points-total` before „Statistik“, text `✦ <total>` (German thousands dot, `formatCount`), `title="Deine Punkte"`; hidden while the total is 0. |
| Result | `#result-points` „+n Punkte“ after the speed line, all run kinds. Praise: „Neuer Punkterekord!“ (course, previous `bestPoints` > 0 and beaten); „Längste Serie: n Zeichen am Stück richtig“ when `errorCount > 0` and longest run ≥ 20. |
| Badges | `through-10` 🏁 „Durchgezogen“ (Beende 10 Übungen, auch wenn dir Fehler passiert sind.), `through-50` 🔥 „Durchhalter“ (… 50 …), `through-100` 🦾 „Unaufhaltsam“ (… 100 …); count = `finishedWithErrors`. 🧗 from the mockup is already „Nicht aufgegeben“, so 🏁 (assumption, names of tiers 2–3 too). Hidden until first progress (0048). |

## 2. Target state
- `combo.js` (pure): `MULTIPLIERS = [1, 2, 4, 8]`, `STEP_CHARS = 10`, `POINTS_PER_CHAR = 10`; `comboOf(text, strokes)` → `{level, multiplier, streak, fill, points, run, bestRun, raises}`; folds `session.strokes` (correct = `stroke.key === text[stroke.position]`), so the typing session needs no new state. `fill` = streak / 10, 1 at ×8. `raises` = number of raises (main compares before/after to play the tone and hide the nudge).
- `rewards.js`: `reachableStars(textLength, errorCount)` = `starsFor({accuracy: L / (L + errors), speed: STAR_SPEED})`; three new badges.
- `progress.js`: `Progress` gets `points` (total) and `finishedWithErrors`; `LessonProgress` gets `bestPoints`. All optional on read (missing → 0), so existing saves and export files stay valid; `version` stays 2. `recordResult(..., {…, points})` updates `bestPoints`; new `recordPoints(progress, points, hadErrors)` adds to the total and the counter for every run kind.
- Exercise screen: `.stats` holds „Fehler“, `.combo` (inline SVG ring + `×n`), `#run-points`, `#stars-left`; `#nudge` paragraph below. Updated in `renderExercise`.

## 3. Steps
1. `combo.js` with tests.
2. `progress.js` fields, `recordPoints`, parse defaults; `rewards.js` `reachableStars`, badges.
3. `index.html`, `styles.css` (classes from `mockup.mjs` CSS, existing tokens; the star colour of the mockup only if it passes the contrast test, else `--accent`), `sound.js` tone.
4. `main.js`: render combo while typing, tone and nudge, record points in `finishExercise`, header total after every save and import/reset.
5. `result-view.js` points line and praise; `sw.js` asset list and `CACHE` bump.

## 4. Tests
- `combo.test.mjs`: raise after exactly 10 correct; error lowers one level, never below ×1; ×8 is the cap; points of a perfect 80-character run = 4,700; repeated wrong keys at one position each lower a level; `bestRun`.
- `progress.test.mjs`: old saves without the new fields parse; `recordPoints` sums and counts only runs with errors; `bestPoints` keeps the maximum.
- `rewards.test.mjs`: `reachableStars` at 0, 1 and many errors for 80 characters; new badges count `finishedWithErrors`.
- e2e: typing a course run with one error shows the ring, „Noch … möglich“ and the nudge; the result page shows „Punkte“; the header total appears after the run and survives a reload.

## 5. Docs
`docs/spec.md` (Belohnungen: Punkte, Multiplikator, Durchgezogen), `docs/glossary.md` (Punkte ↔ `points`, Multiplikator ↔ `combo`, Serie ↔ `run`, Durchgezogen ↔ `through-*`), `docs/architecture/overview.md` (`combo.js`, progress fields), `docs/status.md`, assumptions as one `assumption` decision.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app, light and dark, against the mockups
- [ ] Docs and `docs/status.md` updated in the same commit
