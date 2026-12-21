# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course: lessons, generated texts, scoring, progress, unlock | [M2-lessons](../plans/M2-lessons.md) | done |
| M3 | Save state and polish: export/import, sounds, no-keyboard hint | [M3-save-state](../plans/M3-save-state.md) | done |
| M4 | Rewards: stars, badges, records, break hint, certificate | [M4-rewards](../plans/M4-rewards.md) | done |
| M5 | Settings dialog: theme, sound, save state, reset | [M5-settings](../plans/M5-settings.md) | done |
| M6a | Course in worlds: worlds, lessons, stages, migration | [M6a-worlds](../plans/M6a-worlds.md) | planned |
| M6b | Ghost fingers: Vormachen, „Zeig's mir“ | [M6b-ghost-fingers](../plans/M6b-ghost-fingers.md) | planned |
| M7 | Adaptive practice | [M7-adaptive](../plans/M7-adaptive.md) | planned |

States: open · planned (plan file exists) · in progress · done.

## Now
M1–M5 done: lesson course, results, progress, rewards, and a settings dialog (theme, sound, save state, „Von vorn beginnen“) (`docs/architecture/overview.md`). Assumptions: 0021, 0023, 0025.
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

## Next
M6a, then M6b (course table 0031). Then M7 (plan exists, adapt to M6 first). Order: 0029.

## Open questions for the owner
- Later stages (games, statistics history, Wikipedia texts) are planned only when due.
