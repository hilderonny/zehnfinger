# 0036 – M7 implementation details

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The M7 plan left small details open; the review found that decayed errors never reach 0.

## Decision
- A key counts as having errors from 0.5 weighted errors (`MIN_ERRORS`), not from any error > 0: one old error drops out after 7 exercises, so a fixed weakness leaves the tile (0026 „fixed weaknesses drop out“).
- Drill groups of the shared drill-then-words builder never form a strict alternation, also in world-1 drill exercises (0028).
- Key statistics are only valid for lowercase characters of the whole course; anything else makes the file invalid.
- The adaptive tile is a filled accent button (`.tile.adaptive-tile`) with the weak keys as `<kbd>`; e2e tests count world tiles as `#lesson-tiles .tile`.
- „Übersicht“/Escape from an adaptive exercise go to the world overview; „Nochmal“ recomputes the weak keys.

## Rationale
Smallest choices that satisfy plan M7 and decision 0026.

## Alternatives
- Errors > 0: the tile would almost never hide again.
- Rounding errors in `updateKeyStats`: changes stored data instead of the ranking rule.
