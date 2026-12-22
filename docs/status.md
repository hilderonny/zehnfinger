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
| M10 | Mastery: „gemeistert“ after 5 fast error-free runs (0047) | [M10-mastery](../plans/M10-mastery.md) | done |
| M11 | Knowledge texts and collection „Das weiß ich jetzt“ (0049) | [M11-knowledge-texts](../plans/M11-knowledge-texts.md) | done |
| M13 | Rocket race against one's own record (0052) | [M13-rocket-race](../plans/M13-rocket-race.md) | planned |
| M14 | Lessons learned: compare with template `kiprojektvorlage`, adopt process changes | – (agenda: `docs/lessons-learned.md`) | idea |

Only work list, every idea a row, in order (0037). States: idea · planned · in progress · done.

## Now
M1–M11 done (`docs/architecture/overview.md`); M9 game: `docs/architecture/meteor-game.md`, assumptions 0041; M10 mastery: decision 0047 (`masterRuns` per exercise, missing → 0); badges without progress show only „?“ (0048); posture hint only once (0050); M11: `knowledge-texts.md`, assumptions 0051. Next: implement M13.
- Live at https://hilderonny.github.io/zehnfinger/; every green push to `main` deploys.
- Playwright is pinned to the container's browser (decision 0015, assumption).
