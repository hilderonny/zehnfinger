# 0045 – Progress on unearned badges

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The owner wants the showcase to show how much is missing for each badge.

## Decision
- Every badge has a `count(progress)` and a `target`; it is earned when the count reaches the target (`badgeProgress`).
- An unearned card shows a thin bar and „aktuell / Ziel“ below the how-to, e.g. „1.500 / 10.000“, „3 / 10“, „45 / 60“ (best Wörter speed, 0033), „12 / 21“ (stars of a world, 0044). Earned cards stay as they are.
- Counts: worlds and course in exercises done; the course counts as complete once its last exercise is done, as before.

## Rationale
One format for all badges; the how-to above names the unit. Replaces the per-card alternative rejected in 0043, now that it is asked for.

## Alternatives
- „Noch X …“ text: needs a unit per badge, longer.
