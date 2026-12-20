# 0024 – Reward rules: stars, records, break hint, one milestone

- **Status:** accepted
- **Date:** 2026-12-20

## Context
Details of the rewards of 0019 and 0020, decided while planning M4.

## Decision
- Stars of one attempt: 1 from accuracy 0.9; 2 from 0.95 and 3 from 0.98, each also needing at least 20 keystrokes/min in the same attempt. A lesson keeps its best star count (`stars` in progress; older data without it derives stars from its best values).
- „Neuer Rekord!“ per lesson from the second attempt on, when speed or accuracy beats the lesson's previous best.
- Break hint: practice time counts from opening the app; 5 minutes without a key press reset it. From 15 minutes on, the next result page shows the break hint with a loosening exercise, never during an exercise; afterwards the time starts again.
- All of M4 (stars, badges, records, perseverance displays, break hint, certificate) is one milestone; the owner declined a split.

## Rationale
Accuracy first, a small speed bar keeps top stars meaningful; records only make sense against an earlier attempt; the break hint must not interrupt typing.

## Alternatives
- Rising speed per star (10/20/30) or none: owner chose one bar from 2 stars.
- Break hint immediately at 15 minutes: interrupts an exercise.
- Overall speed record only: rarely reachable for beginners.
- Split into M4a/M4b: owner chose one milestone.
