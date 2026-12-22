# M15b: Practice weak key sequences and movements

**Draft for discussion with the owner (not approved).** Assumptions are marked (A); open questions in section 7.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`, then 0026, 0036, 0042, 0057, 0058; `docs/architecture/key-diagnosis.md`.
2. Affected files: `app/src/key-stats.js`, `key-diagnosis.js`, `text-generator.js`, `lesson-overview-view.js`, `result-view.js`, `diagnosis-view.js`, `main.js`, `styles.css`, `sw.js` (CACHE bump); tests in `tests/unit/`, `tests/e2e/typing.test.mjs`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding once approved)
| Topic | Decision |
|---|---|
| Mockups | `plans/M15b-mockups/1-kachel-*`, `2-uebung-*`, `3-ergebnis-*`, `4-meine-tasten-*`. |
| Targets (A) | „Schwachstellen üben“ picks up to 3 targets of three kinds: key (as 0026), pair (key sequence), movement (from 0057: obere/untere Reihe, gleicher Finger 2×, Handwechsel, Großbuchstaben; not Grundreihe). At most one movement. |
| Choice (A) | Candidates: keys from `weakestKeys`; pairs with `measurePair` errors ≥ 3 % and rating „üben“; movements rated „üben“ by errors, else by tempo. Ranked by error rate ÷ own average (tempo: mean ms ÷ average); a key that is part of a chosen pair is dropped. Only learned characters (`practiceChars`). |
| Text (A) | About 80 characters like 0026: first half drills, second half words. Key: as today. Pair `ab`: groups with the pair and home-row partners (`ftf tft fte`). Movement: groups of learned pairs of that movement (untere Reihe: `fvf jmj dcd`). Words: learned words containing a chosen pair, key or movement pair. No triple runs (0042). |
| Tile | Chips: pairs and keys as `<kbd>`, a movement as text chip with arrow (`↓ untere Reihe`, `↑ obere Reihe`, `⇄ Handwechsel`, `2× gleicher Finger`, `⇧ Großbuchstaben`). |
| Title / result | Title „Schwachstellen · ft e ↓ untere Reihe“; result „Geübt: ft · e · untere Reihe“. (A) One line per pair target: „ft: 1 Fehler in 12 Mal (vorher 14 %)“. |
| Meine Tasten (A) | Button „Das üben: …“ in the tip box, same targets, starts the same exercise; hidden when there is no target. |
| Credit | Unchanged (0026): keystrokes and statistics only, no stars. |

## 2. Target state
`key-diagnosis.js`: `practiceTargets(progress) → Target[]` with `Target = {kind: 'key'|'pair'|'movement', id: string}` (key `e`, pair `ft`, movement `lower`), `targetLabel(target)`. `text-generator.js`: `generateTargetExercise(targets, exerciseIndex, random)` replacing `generateAdaptiveExercise` (keys-only input keeps today's text). `main.js` `current = {kind: 'adaptive', targets}`.

## 3. Steps
1. `practiceTargets` + tests. 2. Text generator + tests. 3. Tile, title, result, Meine Tasten button. 4. Check in the app against the mockups. 5. Docs, `/close-session`.

## 4. Tests
- Targets: ranking, max one movement, key dropped when in a chosen pair, only learned characters, none → empty.
- Text: length, every drill contains a target, words contain a target, no triple runs, only learned characters; keys-only targets give today's shape.
- e2e: seeded progress with a weak pair → tile shows the pair, exercise title, result line; button on Meine Tasten starts it.

## 5. Docs
0026 note („extended by 0059“), new decision 0059 (accepted after discussion), `key-diagnosis.md`, `glossary.md` (Übungsziel), `status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app against the mockups
- [ ] Docs and `docs/status.md` updated in the same commit

## 7. Open questions for the owner
1. Mix of keys, pairs and a movement – or pairs only?
2. Tempo weaknesses too (slow pairs/movements without errors), or only errors?
3. Comparison line on the result page („vorher 14 %“) – wanted?
4. Button „Das üben“ on Meine Tasten – wanted?
