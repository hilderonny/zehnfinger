# 0044 – Badge for all stars of a world

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The owner wants a badge for each world finished with the maximum number of stars.

## Decision
- One badge per world (6), earned when every exercise of the world has 3 stars (stars from `worldSummary` reach 3 × exercises).
- Icon 👑 for all, name „Alle Sterne: <Weltname>“, how-to „Hol dir 3 Sterne in jeder Übung der Welt <Weltname>.“
- Listed after the Dreifach-Stern steps (0034); 25 badges in all. Ids `stars-w1` … `stars-w6`, derived from `WORLDS`, so a new world gets its badge automatically.

## Rationale
Smallest change: derived from stored stars like every badge (0019, 0024); one icon keeps the showcase calm, the world name tells them apart.

## Alternatives
- One icon per world: arbitrary choice, not asked for.
- Badge for all stars of the whole course: covered by the six world badges.
