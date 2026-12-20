# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course: lessons, generated texts, scoring, progress, unlock | [M2-lessons](../plans/M2-lessons.md) | planned |
| M3 | Save state and polish: export/import, sounds, no-keyboard hint | – | open |
| M4 | Rewards: stars, badges, records, break hint, certificate | – | open |
| M5 | Adaptive practice | – | open |

States: open · planned (plan file exists) · in progress · done.

## Now
M1 done: typing screen with fixed home-row text, on-screen keyboard with finger colours and hint, light/dark theme, installable offline PWA, CI with deploy job (`docs/architecture/`).
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

After M1 (decision 0016): only exercise keys coloured, f/j bumps, posture hint at start.

## Next
Implement M2: owner says "Setze `plans/M2-lessons.md` um".

## Open questions for the owner
- Later stages (games, statistics history, Wikipedia texts) are planned only when due.
