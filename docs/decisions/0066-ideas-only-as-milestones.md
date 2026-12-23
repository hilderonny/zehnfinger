# 0066 – Ideas live only as milestone rows

- **Status:** accepted
- **Date:** 2026-12-23

## Context
0065 moved idea details into a spec section „Ideen“, so open points were again listed in two places (spec and status table). The owner wants one place.

## Decision
- An idea exists only as a row in the milestone table of `docs/status.md`, with its options and open questions in the row text. The owner takes it up (`/plan-milestone`) or removes the row.
- `docs/spec.md` describes only what is decided: no milestone numbers, stage table, timing groups or idea section. Details enter the spec when a milestone is planned.
- `tests/meta.test.mjs` checks that `docs/spec.md` has no milestone table and no section „Ideen“.
- Replaces 0065; the rest of 0065 (spec by topic, work order only in status) stays.

## Rationale
One list of open points that can be started or deleted without touching the spec.

## Alternatives
- Spec section „Ideen“ (0065): a second place for the same open points.
