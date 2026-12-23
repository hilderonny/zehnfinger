# Combo points

Decisions 0062 (rules), 0063 (details).

## Logic (pure)
- `combo.js`: `MULTIPLIERS`, `STEP_CHARS`, `POINTS_PER_CHAR`, `PRAISED_RUN`; `comboOf(text, strokes)` → `{level, multiplier, streak, fill, points, run, bestRun, raises}`, folded from `session.strokes`, so `typing-session.js` holds no combo state.
- `progress.js`: optional `points`, `finishedWithErrors` (progress) and `bestPoints` (lesson), missing = 0; `recordPoints(progress, points, hadErrors)` for every typing run, `recordResult(..., {points})` for the course record.
- `rewards.js`: `reachableStars(textLength, errorCount)`; badges `through-10/50/100` count `finishedWithErrors`.

## DOM
- `main.js`: `renderCombo()` inside `renderExercise`; the keydown handler compares `raises` before and after to play tone `combo` and hide `#nudge`; `#nudge` shows at the first error. `finishExercise` records points for every run kind; `storeProgress()` saves and updates `#points-total` in the header (hidden at 0).
- `.stats` holds errors, ring `#combo` (`#combo-ring` via `stroke-dashoffset` on `pathLength="100"`, `#combo-text`), `#run-points`, `#stars-left` (course runs only).
- `result-view.js`: `RunPoints` → `#result-points` and the praise lines „Neuer Punkterekord!“, „Längste Serie“.
