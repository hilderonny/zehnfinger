# 0025 – M4 implementation details

- **Status:** assumption
- **Date:** 2026-12-20

## Context
The M4 plan left small details open.

## Decision
- Stars are shown as „★★☆“ in the accent colour; tiles show them only after the first attempt.
- Result page order: stars, accuracy, speed, main message, then a list (record, fewer errors, new badges with icon), then the break box.
- Every keydown on any screen counts as activity for the break timer; the timer uses `performance.now()`.
- The certificate shows „Dein Name“ until a name is typed, the date in long German form („20. Dezember 2026“) and the best speed of passed lessons. Printing shows only the certificate on white.
- Header order: Abzeichen, Speicherstand, Haltung, Ton, Farbschema. „🎓 Urkunde“ sits below the lesson tiles.
- `rewards.js` and `progress.js` import each other; only functions cross the cycle, so module evaluation order does not matter.

## Rationale
Smallest choices that satisfy the plan; the certificate must print well regardless of the screen theme.

## Alternatives
- Break timer from typing in exercises only: misses time spent reading results.
