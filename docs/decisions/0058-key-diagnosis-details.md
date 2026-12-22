# 0058 – Meine Tasten: implementation details

- **Status:** assumption
- **Date:** 2026-12-22

## Context
Plan M15a left a few details open; one plan row (20 hits before a value shows) did not work out.

## Decision
- Thresholds: a key, finger or movement shows from 10 weighted hits, a key pair from 5 (`MIN_DIAG_HITS`, `MIN_PAIR_HITS`). With decay 0.9 the weight settles at 10× the count per run, so 20 would need every key twice per exercise and most pairs would never show. „Schwachstellen üben“ keeps 20 (0026).
- Error rates below 3 % are always „super“. Movement ratings compare with the average over all pairs, finger heat with the average over all fingers.
- The weakness sentences: errors – the most frequent confusion (at least 1 weighted), then the worst pair if its error rate is at least 3 %; tempo – the slowest movement not rated „super“ (with its two slowest keys for a row movement), then the slowest pair if it is not „super“. Same finger adds „derselbe … muss … nach oben/unten/zur Seite“.
- A wrong key equal to the right letter (only Shift missing) is no confusion; it counts for the group Großbuchstaben. Confusions with space are not stored.
- Thumbs and Shift keys stay grey: space is not diagnosed, Shift shows as Großbuchstaben.
- Popup: confusion kind „gleicher Finger“, „<Finger> daneben“, „andere Hand“ or „anderer Finger“; pairs before and after the key only if not „super“. Mode is not stored.

## Rationale
Smallest choices that make the approved mockups work with real amounts of typing.

## Alternatives
- Keep 20 hits for everything (plan M15a): the page would stay grey for most keys and pairs.
- Slower decay for the diagnosis only: two decay rules for one idea of „recent practice“.
