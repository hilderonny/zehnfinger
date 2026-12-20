# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course: lessons, generated texts, scoring, progress, unlock | [M2-lessons](../plans/M2-lessons.md) | done |
| M3 | Save state and polish: export/import, sounds, no-keyboard hint | [M3-save-state](../plans/M3-save-state.md) | done |
| M4 | Rewards: stars, badges, records, break hint, certificate | [M4-rewards](../plans/M4-rewards.md) | planned |
| M5 | Adaptive practice | – | open |

States: open · planned (plan file exists) · in progress · done.

## Now
Core complete (M1–M3): lesson course with unlock, results, progress in `localStorage`, export/import with confirmation, quiet switchable tones, no-keyboard hint (`docs/architecture/overview.md`). Assumptions: 0021, 0023.
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

## Next
Implement M4: owner says "Setze `plans/M4-rewards.md` um".

## Open questions for the owner
- Later stages (games, statistics history, Wikipedia texts) are planned only when due.
