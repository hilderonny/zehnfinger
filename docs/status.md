# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course: lessons, generated texts, scoring, progress, unlock | [M2-lessons](../plans/M2-lessons.md) | done |
| M3 | Save state and polish: export/import, sounds, no-keyboard hint | [M3-save-state](../plans/M3-save-state.md) | done |
| M4 | Rewards: stars, badges, records, break hint, certificate | [M4-rewards](../plans/M4-rewards.md) | done |
| M5 | Adaptive practice | – | open |

States: open · planned (plan file exists) · in progress · done.

## Now
M1–M4 done: lesson course, results, progress, export/import, tones, no-keyboard hint, and rewards (stars, 13 badges with showcase, records, perseverance praise, break hint, printable certificate) (`docs/architecture/overview.md`). Assumptions: 0021, 0023, 0025.
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

## Next
Plan M5 adaptive practice: `/plan-milestone M5 adaptive`. M5 needs per-key error data, which progress does not store yet.

## Open questions for the owner
- Later stages (games, statistics history, Wikipedia texts) are planned only when due.
