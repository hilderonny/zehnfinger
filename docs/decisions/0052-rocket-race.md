# 0052 – Rocket race against one's own record

- **Status:** accepted
- **Date:** 2026-12-22

## Context
0040 planned a rocket race against one's own record as the second small game (M13). Mockups were approved (`plans/M13-mockups/`).

## Decision
- The own rocket flies a fixed track; each correct character moves it one step. A dashed ghost rocket replays the best run exactly.
- Text: random words from the learned keys (word pool of the meteor game), exactly 100 characters.
- Record: the fastest time; also shown as Anschläge/Min. No minimum accuracy.
- A wrong key blocks like in exercises (0012): error tone, rocket stays, no time penalty.
- Countdown „3, 2, 1, Los!“; the time runs from „Los!“.
- Entry: tile „🚀 Raketenrennen“ beside the other tiles, shown once world 4 is done; the meteor game is enough before that.
- Rewards: personal record only, no stars or badges (0019); keystrokes count toward total keystrokes and key statistics.

## Rationale
Racing one's own ghost makes progress visible without comparing with others. A fixed length makes times comparable; blocking keeps accuracy relevant without a separate rule. After world 4 all letters are learned, so the texts read like real words.

## Alternatives
- Fixed time, count characters: no clear finish line.
- Minimum accuracy for a record: an extra rule; blocking already costs time.
- Time penalty per error: harder to explain to children.
- Unlock after world 1 like the meteor game: owner wants one game at a time.
