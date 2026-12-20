# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course: lessons, generated texts, scoring, progress, unlock | [M2-lessons](../plans/M2-lessons.md) | done |
| M3 | Save state and polish: export/import, sounds, no-keyboard hint | [M3-save-state](../plans/M3-save-state.md) | planned |
| M4 | Rewards: stars, badges, records, break hint, certificate | – | open |
| M5 | Adaptive practice | – | open |

States: open · planned (plan file exists) · in progress · done.

## Now
M2 done: lesson overview (17 lessons, unlock at 90 %), generated exercises with drills and words, result page with accuracy and speed, progress in `localStorage` (`docs/architecture/overview.md`). Small choices: decision 0021 (assumption).
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

## Next
Implement M3: owner says "Setze `plans/M3-save-state.md` um".

## Open questions for the owner
- Later stages (games, statistics history, Wikipedia texts) are planned only when due.
