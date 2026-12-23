# 0065 – Spec describes the product, status.md the work

- **Status:** superseded by 0066
- **Date:** 2026-12-23

## Context
`docs/spec.md` had a stage table („Ausbaustufen“) and the groups „Kern / Bald danach / Später“ beside the milestone table in `docs/status.md`. The spec table stopped at M15, missed ideas such as M18, and listed „Weitere Spiele“ that had no status row; details of M18 lived only in its status row, although 0037 puts idea details into the spec. The owner asked to remove these contradictions.

## Decision
- `docs/spec.md` describes what the app does and should do, grouped by topic. It has no milestone numbers, stage table or timing groups.
- Order and state of work live only in the milestone table of `docs/status.md` (0037).
- Ideas not yet decided are described in the spec section „Ideen“; each has a status row. When the owner adds or details an idea, Claude writes it there (that counts as the owner's request to change the spec).
- A status row holds a short title and, per 0037, the blocking question in a few words; options and details are in the spec.
- `tests/meta.test.mjs` checks that `docs/spec.md` contains no milestone table.

## Rationale
One fact in one place: a second milestone list in the spec goes stale and contradicts the work list.

## Alternatives
- Keep the spec table and update it at every `/close-session`: one more place to maintain, already forgotten from M16 on.
