# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course: lessons, generated texts, scoring, progress, unlock | [M2-lessons](../plans/M2-lessons.md) | done |
| M3 | Save state and polish: export/import, sounds, no-keyboard hint | [M3-save-state](../plans/M3-save-state.md) | done |
| M4 | Rewards: stars, badges, records, break hint, certificate | [M4-rewards](../plans/M4-rewards.md) | done |
| M5 | Settings dialog: theme, sound, save state, reset | [M5-settings](../plans/M5-settings.md) | planned |
| M6 | Course in worlds: stages, movement exercises, ghost fingers | – | open |
| M7 | Adaptive practice | [M7-adaptive](../plans/M7-adaptive.md) | planned |

States: open · planned (plan file exists) · in progress · done.

## Now
M1–M4 done: lesson course, results, progress, export/import, tones, no-keyboard hint, and rewards (stars, 13 badges with showcase, records, perseverance praise, break hint, printable certificate) (`docs/architecture/overview.md`). Assumptions: 0021, 0023, 0025.
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

## Next
Implement M5: owner says "Setze `plans/M5-settings.md` um". Then M6 course in worlds (0028; first a full course table for the owner to review), then M7 (plan exists, adapt to M6 first). Order: 0029.

## Open questions for the owner
- Later stages (games, statistics history, Wikipedia texts) are planned only when due.
