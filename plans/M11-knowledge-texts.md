# M11: Wissenstexte and the collection „Das weiß ich jetzt“

> Rules: decision 0049. Texts: `plans/M11-texts/texts.md` (owner-checked, copy unchanged). Approved mockups: `plans/M11-mockups/` (1 star map tile, 2 choice screen, 3 typing, 4 result, 5 collection, 6 reading; light and dark; generator `mockup.mjs` with the CSS used). Match them.

## 0. Read first
1. `docs/status.md`, `docs/decisions/README.md`; decisions 0019, 0024, 0033, 0040, 0045, 0047, 0048, 0049. `docs/architecture/overview.md`, `docs/architecture/testing.md`.
2. Affected files: new `app/src/knowledge-texts.js`, new `app/src/knowledge-view.js`; `app/src/lessons.js` (Ä), `app/src/progress.js`, `app/src/rewards.js`, `app/src/main.js`, `app/index.html`, `app/styles.css`, `app/sw.js`; tests `tests/unit/knowledge-texts.test.mjs` (new), `progress.test.mjs`, `rewards.test.mjs`, `lessons.test.mjs`, `save-state.test.mjs` (if it lists fields), `tests/e2e/typing.test.mjs`; docs `docs/glossary.md`, `docs/architecture/overview.md`, `docs/spec.md`, `README.md` (if it lists features).
3. Baseline: working tree clean, `npm run check` green.

## 1. Decisions (binding)
| Topic | Decision |
|---|---|
| Source | Texts written by Claude, checked by the owner, built into the app; fully offline. No Wikipedia, no network (owner). |
| Characters | Only keys the course teaches: letters, ä ö ü ß, capitals incl. Ä Ö Ü, space, `,` `.` `-`. Numbers are written as words. No digits, `? ! : "` (owner). |
| Ä | The course lacked capital Ä (`RIGHT_CAPITALS` in `lessons.js`); add `'Ä'` after `'Ö'`. Exercise ids stay, no migration. |
| Unlock | Tile „📚 Wissenstexte“ in `.tile-row` after the game tile, visible once the course is complete (badge `course` earned); line „n von 30 gesammelt“ (mockup 1). |
| Amount | 30 texts, 300–500 characters, 6 topics à 5: Tiere, Weltall, Körper, Erde und Natur, Erfindungen, Früher; age 8–12 (owner). |
| Order | Free choice, all texts open at once (owner). |
| Choice screen | Title „📚 Wissenstexte“, back „← Sternenkarte“, intro line, button „🧠 Das weiß ich jetzt · n von 30“, per topic a heading with icon and a grid of title cards; collected ones show a green ✓ (mockup 2). |
| Typing | Exercise screen: title „📚 <Titel>“, back button „Wissenstexte“, no stage hint, no „Zeig's mir“; text in larger line-wrapped font (`.text.knowledge`); a wrong key stops as everywhere (0012); keyboard and hint as usual (mockup 3). Escape → choice screen. |
| Scoring | Counts for total keystrokes and key statistics (adaptive practice); not for stars, unlock, mastery, records or speed badges (owner, 0033). |
| Result | Title „Geschafft!“, no stars, accuracy and speed. ≥ 90 % and new: message „🧠 „<Titel>“ ist jetzt in deiner Sammlung.“ and praise „n von 30 Texten gesammelt“ plus badge lines. ≥ 90 % and already collected: message „Schon in deiner Sammlung.“ < 90 %: „Mit 90 % Genauigkeit kommt der Text in deine Sammlung.“ Buttons: Nochmal, „Nächster Text“ (next text in list order not yet collected, else the next one; wraps), „Wissenstexte“ (mockup 4). Break hint as in exercises (0024). |
| Collection | Screen „🧠 Das weiß ich jetzt“, back „← Wissenstexte“, line „n von 30 Texten gesammelt. …“, same grid: collected → title with 📖, others → „?“ card, not clickable (mockup 5). A collected card opens the reading view: topic, title, full text, button „Nochmal tippen“, back „← Sammlung“ (mockup 6). |
| Badges | New row „Bücherwurm“: 📗 Wissensdurst (5), 📚 Bücherwurm (15), 🦉 Weise Eule (30); how-to „Sammle n Wissenstexte.“; progress per 0045, hidden per 0048. |
| Data | `progress.knowledge: string[]`, collected text ids in collection order, no duplicates; missing → `[]`; unknown ids are kept (texts may be renamed later) but not counted; not an array of strings → progress invalid like other fields. Version stays 2; export/import carries it (0049). |

## 2. Target state
`app/src/knowledge-texts.js` (pure data):
```js
/** @typedef {{id: string, title: string, text: string}} KnowledgeText */
/** @typedef {{id: string, name: string, icon: string, texts: KnowledgeText[]}} KnowledgeTopic */
export const KNOWLEDGE_TOPICS = [ { id: 'tiere', name: 'Tiere', icon: '🐋', texts: [ … ] }, … ];
export const KNOWLEDGE_TEXTS = KNOWLEDGE_TOPICS.flatMap((t) => t.texts);
export const KNOWLEDGE_BY_ID = Object.fromEntries(KNOWLEDGE_TEXTS.map((t) => [t.id, t]));
/** Next text after id: first not collected after it (wrapping), else the one after it. */
export function nextKnowledgeText(id, collected) { … }
```
Topic icons: tiere 🐋, weltall 🪐, koerper 🫀, natur 🌋, erfindungen 💡, frueher 🏰. Ids and titles exactly as in `plans/M11-texts/texts.md`.

`progress.js`: `knowledge` in `emptyProgress`, `readProgress`; `recordKnowledge(progress, id)` → `{progress, isNew}` (appends if absent); `collectedCount(progress)` counts known ids only.

`rewards.js`: badges `knowledge-5/15/30`, count = `collectedCount`.

`knowledge-view.js`: renders the choice grid, the collection grid and the reading view into one `#knowledge` section (`data-screen` values `knowledge`, `collection`, `reading`); DOM only, text via `textContent`.

`main.js`: tile render and click; start a text like an exercise with a `knowledge` mode (no exercise id); on completion `recordPractice`, `recordKeyStats`, and `recordKnowledge` when accuracy ≥ `UNLOCK_ACCURACY`; result buttons per mode.

## 3. Steps
1. `lessons.js`: add `'Ä'`.
2. `knowledge-texts.js` from `plans/M11-texts/texts.md`.
3. `progress.js`, `rewards.js` with unit tests.
4. `index.html` section `#knowledge`, `knowledge-view.js`, styles from the mockup CSS (adapt to theme variables).
5. `main.js` wiring: tile, typing mode, result, collection, reading, Escape.
6. `sw.js`: new files in `ASSETS`, bump `CACHE`.
7. e2e test, docs, status.

## 4. Tests
- `knowledge-texts.test.mjs`: 6 topics × 5 texts; unique ids; every text 300–500 characters, only characters of `learnedChars(last exercise)`, no double spaces, ends with `.`; `nextKnowledgeText` skips collected and wraps.
- `lessons.test.mjs`: Ä is learned after world 6 and its key hint uses Shift links.
- `progress.test.mjs`: `knowledge` default, read of missing/invalid field, `recordKnowledge` no duplicates, unknown ids kept but not counted.
- `rewards.test.mjs`: knowledge badges count; speed badges ignore knowledge runs (no exercise entry).
- e2e: completed course → tile visible → type a text with no errors → result shows collection line → collection shows its title and 29 „?“.

## 5. Docs
`docs/glossary.md` (Wissenstext, Wissenssammlung, Lesen), `docs/architecture/overview.md` (new modules), `docs/spec.md` (already updated in planning), `docs/status.md`.

## 6. Acceptance
- [ ] `npm run check` green
- [ ] Checked in the running app, light and dark, against the mockups
- [ ] Docs and `docs/status.md` updated in the same commit
