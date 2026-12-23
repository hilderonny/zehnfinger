# 0037 – Milestone table is the only work list

- **Status:** accepted
- **Date:** 2026-12-21

## Context
`docs/status.md` had a milestone table plus "Next" and "Open questions" lists; ideas for later stages lived only in `docs/spec.md` and in prose. The owner wants one place to look instead of searching the repository.

## Decision
- The milestone table in `docs/status.md` is the only list of work. Every idea gets a row with state `idea`, even if it may never be built; sessions without code (e.g. a lessons-learned session) are rows too.
- No separate "Next", todo or open-question lists. Row order is the intended order; details of an idea are in `docs/spec.md`; a question that blocks a milestone goes into that row's text.
- `tests/meta.test.mjs` checks that `docs/status.md` has only the sections "Milestones" and "Now".

Note: 0065 removes the stage table from `docs/spec.md`; idea details go to its section „Ideen“.

## Rationale
One list is found without searching and cannot contradict a second one.

## Alternatives
- Keep "Next" and "Open questions" beside the table: two places for the same thing, ideas got lost in prose.
