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
| M6a | Course in worlds: worlds, lessons, stages, migration | [M6a-worlds](../plans/M6a-worlds.md) | done |
| M6b | Ghost fingers: Vormachen, „Zeig's mir“ | [M6b-ghost-fingers](../plans/M6b-ghost-fingers.md) | done |
| M7 | Adaptive practice | [M7-adaptive](../plans/M7-adaptive.md) | done |

States: open · planned (plan file exists) · in progress · done.

## Now
M1–M7 done: course in 6 worlds (75 exercises), ghost fingers, adaptive practice („Schwachstellen üben“), progress v2 with key statistics, rewards, settings (`docs/architecture/overview.md`). Assumptions: 0021, 0023, 0025, 0032, 0035, 0036.
- Speed badges only from Wörter exercises (0033); 19 badges with steps for Fehlerfrei and Dreifach-Stern (0034).
- Review M6a, skipped: an old app tab open during the update can overwrite v2 progress with v1 (0032).
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).

## Next
1. Lessons-learned session with the owner: compare this project with its template repo `kiprojektvorlage`; decide which process changes (e.g. Claude projects, not single sessions) belong in the template.
2. Turn the ideas (games, statistics history, Wikipedia texts) into milestones (`/plan-milestone`).

## Open questions for the owner
None.
