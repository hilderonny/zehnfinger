# 0048 – Badges stay hidden until first progress

- **Status:** accepted
- **Date:** 2026-12-21

## Context
The owner wants more suspense in the showcase: a child should not see at once what all badges are about.

## Decision
- An unearned badge whose progress is 0 (`badgeProgress().current === 0`) shows only a big question mark: no icon, name, how-to or bar.
- From the first progress on (e.g. 1 / 10) it shows as before (0045); earned badges are unchanged.
- No hint text and no counter like „12 von 28 entdeckt“.

## Rationale
Discovering a badge becomes a small reward of its own; progress already reveals what a badge is about.

## Alternatives
- Hint text or discovered counter: rejected by the owner.
