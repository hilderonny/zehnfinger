# 0050 – Posture hint opens automatically only at the first start

- **Status:** accepted
- **Date:** 2026-12-21

## Context
The posture hint opened at every app start (0016). The owner finds this tedious: later starts should go straight to the star map.

## Decision
- The hint opens by itself only while `zehnfinger.posture-seen` is missing in `localStorage`; closing it („Los geht's“ or Enter) stores `yes`.
- Every later start shows the star map at once; the header button „Haltung“ still opens the hint.
- The flag is a device setting like theme and sound: not part of the exported progress, kept by „Von vorn beginnen“ and by an import. (Claude's assumption.)

## Rationale
Children read the hint once; afterwards it only delays the start. The button keeps it reachable.

## Alternatives
- Show it again after a while or on reset: not asked for.
