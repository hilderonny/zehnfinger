# 0034 – More steps for „Fehlerfrei“ and „Dreifach-Stern“

- **Status:** accepted
- **Date:** 2026-12-21

## Context
The owner wanted more badges for error-free runs and three stars.

## Decision
- Counted per different exercise, never per run (0019, 0020): an exercise counts once it was typed without errors (`perfectAtAttempt`) or has 3 stars.
- Fehlerfrei: 🎯 Treffsicher (10), 🏹 Meisterschütze (25), 💎 Makellos (50).
- Dreifach-Stern: 🌟 Sternensammler (5), 🌠 Sternschnuppe (10), 🌌 Sternenhimmel (20).
- 19 badges in all.

## Rationale
Rewards skill across the course; with 75 exercises, 100 different error-free exercises are impossible, so 10/25/50.

## Alternatives
- Count error-free runs (10/50/100): rewards repeating one easy exercise, conflicts with 0019; needs a new progress field.
