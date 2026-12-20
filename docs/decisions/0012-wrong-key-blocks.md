# 0012 – Wrong key blocks the cursor

- **Status:** accepted
- **Date:** 2026-12-20

## Context
Behaviour on a wrong keystroke.

## Decision
The cursor stays on the character until the correct key is typed. Each wrong keystroke counts as an error; the character is marked red.

## Rationale
Common in typing courses for children; the learner always types the right key once.

## Alternatives
- Advance and keep the wrong character: faster, but errors pile up unnoticed.
