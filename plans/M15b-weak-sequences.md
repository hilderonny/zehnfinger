# M15b: Practice weak key sequences and movements

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`, then 0026, 0036, 0042, 0057, 0058, 0059; `docs/architecture/key-diagnosis.md`.
2. Affected files: `app/src/key-stats.js`, `key-diagnosis.js`, `text-generator.js`, `lesson-overview-view.js`, `result-view.js`, `diagnosis-view.js`, `main.js`, `styles.css`, `sw.js` (CACHE bump); tests in `tests/unit/`, `tests/e2e/typing.test.mjs`.
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Mockups | `plans/M15b-mockups/1-kachel-*`, `2-uebung-*`, `3-ergebnis-*`, `4-statistik-*` (owner approved 2026-12-23). |
| Targets (owner: mixed) | „Schwachstellen üben“ picks up to 3 targets of three kinds: key (as 0026), pair (key sequence), movement (from 0057: obere/untere Reihe, gleicher Finger 2×, Handwechsel, Großbuchstaben; not Grundreihe). At most one movement. |
| Choice (owner: tempo too) | Candidates: keys from `weakestKeys`; pairs rated „üben“ by errors (rate ≥ 3 %) or by tempo; movements rated „üben“ by errors or by tempo. Ranked by error rate ÷ own average (tempo: mean ms ÷ average); a key that is part of a chosen pair is dropped. Only learned characters (`practiceChars`). |
| Text | About 80 characters like 0026: first half drills, second half words. Key: as today. Pair `ab`: groups with the pair and home-row partners (`ftf tft fte`). Movement: groups of learned pairs of that movement (untere Reihe: `fvf jmj dcd`). Words: learned words containing a chosen pair, key or movement pair. No triple runs (0042). |
| Tile | Chips: pairs and keys as `<kbd>`, a movement as text chip with arrow (`↓ untere Reihe`, `↑ obere Reihe`, `⇄ Handwechsel`, `2× gleicher Finger`, `⇧ Großbuchstaben`). |
| Title / result | Title „Schwachstellen · ft e ↓ untere Reihe“; result „Geübt: ft · e · untere Reihe“. No comparison with earlier values (owner). |
| Statistik (owner: yes) | Page renamed from „Meine Tasten“ (done before M15b). Button „Das üben: …“ in the tip box, same targets, starts the same exercise; hidden when there is no target. |
| Credit | Unchanged (0026): keystrokes and statistics only, no stars. |

## 2. Target state
`key-diagnosis.js`: `practiceTargets(progress) → Target[]` with `Target = {kind: 'key'|'pair'|'movement', id: string}` (key `e`, pair `ft`, movement `lower`), `targetLabel(target)`. `text-generator.js`: `generateTargetExercise(targets, exerciseIndex, random)` replacing `generateAdaptiveExercise` (keys-only input keeps today's text). `main.js` `current = {kind: 'adaptive', targets}`.

## 3. Steps
1. `practiceTargets` + tests. 2. Text generator + tests. 3. Tile, title, result, Statistik button. 4. Check in the app against the mockups. 5. Docs, `/close-session`.

## 4. Tests
- Targets: ranking, max one movement, key dropped when in a chosen pair, only learned characters, none → empty.
- Text: length, every drill contains a target, words contain a target, no triple runs, only learned characters; keys-only targets give today's shape.
- e2e: seeded progress with a weak pair → tile shows the pair, exercise title, result „Geübt: …“; button on Statistik starts it.

## 5. Docs
0026 note („extended by 0059“), `key-diagnosis.md`, `glossary.md` (Übungsziel), `status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app against the mockups
- [ ] Docs and `docs/status.md` updated in the same commit

