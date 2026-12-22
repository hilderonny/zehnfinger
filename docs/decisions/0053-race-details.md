# 0053 – Raketenrennen: implementation details

- **Status:** assumption
- **Date:** 2026-12-22

## Context
Plan M13 left a few details open.

## Decision
- Text: candidates are the pool words that still leave at least 3 characters; words are added until none fits. The fill-up group of the last word uses the letters of the pool.
- Ghost times are whole ms (rounded); the race time is the last of them.
- Rockets glide to their new position in 0.15 s (CSS transition); the ghost moves by whole characters like the rule says.
- The text pill shows up to 16 characters before and 28 after the cursor, cut at word borders, with „…“; it is hidden at the finish (mockup 4).
- „vorn!“ shows only while racing, not in pause or at the finish. The HUD record shows the record of the race start and switches to the new record at the finish.
- Hint below the keyboard: „Gleich geht es los …“ during the countdown, „Tippe den Text. Jedes richtige Zeichen bringt deine Rakete weiter.“ while racing (mockups 2, 3).
- Named keys other than Escape and Enter are ignored while racing; Shift alone too.

## Rationale
Smallest choices that match the approved mockups and plan M13.

## Alternatives
- Smooth ghost interpolation between characters: not what the ghost rule says.
