# Status

_Read at the start of every session, updated at the end (`/close-session`). Current state only; finished detail moves to `docs/archive.md`._

## Milestones
| # | Milestone | Plan | State |
|---|---|---|---|
| M1 | Skeleton: PWA, offline, typing screen, on-screen keyboard, CI deploy | [M1-skeleton](../plans/M1-skeleton.md) | done |
| M2 | Lesson course | [M2-lessons](../plans/M2-lessons.md) | done |
| M3 | Save state, sounds, no-keyboard hint | [M3-save-state](../plans/M3-save-state.md) | done |
| M4 | Rewards | [M4-rewards](../plans/M4-rewards.md) | done |
| M5 | Settings dialog | [M5-settings](../plans/M5-settings.md) | done |
| M6a | Course in worlds: worlds, lessons, stages, migration | [M6a-worlds](../plans/M6a-worlds.md) | done |
| M6b | Ghost fingers: Vormachen, „Zeig's mir“ | [M6b-ghost-fingers](../plans/M6b-ghost-fingers.md) | done |
| M7 | Adaptive practice | [M7-adaptive](../plans/M7-adaptive.md) | done |
| M8 | Star map (0038) | [M8-star-map](../plans/M8-star-map.md) | done |
| M9 | Small games: Meteoritenschauer (0040) | [M9-meteor-shower](../plans/M9-meteor-shower.md) | done |
| M10 | Statistics history | – | idea |
| M11 | Wikipedia texts, knowledge collection | – | idea |
| M12 | Mastery: „gemeistert“ beside „geschafft“ (repeated runs, time gap, speed) | – | idea |
| M13 | Rocket race against one's own record (0040) | – | idea |
| M14 | Lessons learned: compare with template `kiprojektvorlage`, adopt process changes | – (agenda: `docs/lessons-learned.md`) | idea |

Only work list, every idea a row, in order (0037). States: idea · planned · in progress · done.

## Now
M1–M9 done (`docs/architecture/overview.md`); M9 game: `docs/architecture/meteor-game.md`, assumptions 0041. Next: M10.
- Review M6a, skipped: an old app tab open during the update can overwrite v2 progress with v1 (0032).
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).
