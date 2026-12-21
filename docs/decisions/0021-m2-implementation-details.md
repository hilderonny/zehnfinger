# 0021 – M2 implementation details

- **Status:** assumption
- **Date:** 2026-12-20
- **Note:** drill shape replaced by 0042.

## Context
The M2 plan left small details open.

## Decision
- The Shift lesson (`l17`) has no `newKeys`; its drills are home-row capitals followed by the small letter twice (`Fff Jjj Ööö`).
- Drills start with each new key three times, then random 2–4 key groups or triples; words never repeat the previous token.
- The word list (`word-list.js`) was written by Claude: about 2270 words, nouns capitalised.
- Accuracy is shown rounded down to whole percent, so a locked lesson never reads „90 %“.
- After the last lesson the result page says „Du hast alle Lektionen geschafft!“.
- `highlightKey` takes the list of keys to press (a letter and maybe a Shift key); the finger hint text lives in `keyHint` in `layout.js`.
- One invalid lesson entry or an unknown lesson id makes `parseProgress` return empty progress.

## Rationale
Smallest choices that satisfy the plan and keep logic pure and tested.

## Alternatives
- Drills of random capitals with punctuation: hard to read.
- Dropping only invalid lesson entries: more code for a case that only arises from tampered data.
