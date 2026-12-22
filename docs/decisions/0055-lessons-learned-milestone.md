# 0055 – Lessons learned is always the last milestone

- **Status:** accepted
- **Date:** 2026-12-22

## Context
M14 (lessons learned) carried the process insights of M1–M13 into the template `hilderonny/kiprojektvorlage` (its decisions 0005–0011). It had to be renumbered each time a milestone was added, and its agenda depended on the owner remembering points.

## Decision
- The milestone table ends with a row `LL` "Lessons learned" that always stays last (tested); its id has no number.
- Its agenda is `docs/lessons-learned.md`. A process insight that may help the template is added there as soon as it comes up (`/close-session`, `/change-process`).
- Same rule as the template's decision 0006.

## Rationale
A planned row is not forgotten; the agenda keeps insights between sessions.

## Alternatives
- A numbered lessons-learned milestone: renumbered with every new milestone.
