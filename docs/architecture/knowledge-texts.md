# Wissenstexte and the collection „Das weiß ich jetzt“

Decision 0049. Plan and approved mockups: `plans/M11-knowledge-texts.md`, `plans/M11-mockups/`. Wording source: `plans/M11-texts/texts.md`.

## Modules
- `knowledge-texts.js` (pure data): `KNOWLEDGE_TOPICS` (6 × 5, with icon), `KNOWLEDGE_TEXTS` (list order), `KNOWLEDGE_BY_ID`, `topicOf(id)`, `nextKnowledgeText(id, collected)` (first not collected after `id`, wrapping; else the one after it). A test keeps every text at 300–500 characters of `learnedChars(last exercise)`.
- `progress.js`: `knowledge: string[]` (collection order); `recordKnowledge(progress, id)` → `{progress, isNew}`; `collectedCount` counts known ids only; `readProgress` drops duplicates, keeps unknown ids, rejects anything but an array of strings.
- `rewards.js`: badges `knowledge-5/15/30` count `collectedCount`.
- `knowledge-view.js` (DOM): `renderChoice`, `renderCollection`, `renderReading` fill the one section `#knowledge` (screens `knowledge`, `collection`, `reading`); `tileCountText`, `collectedText`.

## Wiring (`main.js`)
- `#knowledge-tile` in `.tile-row` after `#game-tile`, shown once the badge `course` is earned.
- A text runs on the exercise screen as `current = {kind: 'knowledge', id}`: `.text.knowledge` (smaller font), no stage hint, no „Zeig's mir“; back and Escape go to the choice screen.
- Finish: `recordPractice`, `recordKeyStats`, and `recordKnowledge` from `UNLOCK_ACCURACY`; no exercise entry, so no stars, unlock, mastery or speed badges. `renderResult(…, newlyCollected)` picks the message; „Nächster Text“ uses `nextKnowledgeText`.
- Escape: reading → collection → choice → star map.
