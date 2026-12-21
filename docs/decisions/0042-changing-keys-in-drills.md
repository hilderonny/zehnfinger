# 0042 – Changing keys in drills, no hammering

- **Status:** accepted
- **Date:** 2026-12-21
- **Note:** replaces the drill shape of 0021 („random 2–4 key groups or triples“) and, for two keys, the alternation ban of 0028.

## Context
The owner found that drills in which one character comes three or more times in a row (spaces counted as nothing, e.g. `ff f`) turn into hammering one key; the learning effect comes from changing keys.

## Decision
- Generated texts never contain a character three or more times in a row, spaces ignored. Only the start of a drill keeps each key tripled once (`fff jjj`).
- Drills (Grundreihe) are 120 instead of 80 characters: a third line of changing keys after the start.
- Assumption: a single weak key in adaptive practice is drilled together with the learned home-row keys, since one key alone can only be hammered.
- With exactly two keys (drills, Neue Tasten) a strict alternation such as `fjf` is allowed, but never two in a row; otherwise the two rules leave only pairs like `ff jj ff`. With more keys it stays forbidden.
- Texts stay newly random on every run.

## Rationale
Changing keys trains finger movement and key finding; the tripled start still shows where each key is.

## Alternatives
- Drop the tripled start: owner wants to keep it.
