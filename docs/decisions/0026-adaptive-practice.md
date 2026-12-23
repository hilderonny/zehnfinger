# 0026 – Adaptive practice of weak keys

- **Status:** accepted
- **Date:** 2026-12-21
- **Note:** extended by 0059 (pairs and movements as targets). Milestone renamed from M5 to M7 in 0029. With the M6 open rule, „unlocked“ means the highest done exercise (plan M7).

## Context
Details of the adaptive practice of 0009, decided while planning M5.

## Decision
- Per key the app keeps keystrokes and errors from all exercises. After each exercise old values are multiplied by 0.9, so recent practice counts more. A key counts once it has at least 20 (weighted) keystrokes; the error rate ranks the keys.
- A tile „Schwachstellen üben“ above the lessons shows the up to 3 weakest keys (only keys of unlocked lessons, only keys with errors). It appears once such keys exist.
- An adaptive exercise counts for total keystrokes (amount badges) and the key statistics, not for stars, records or unlocking. Its result page shows accuracy, speed and „Geübt: k ö g“.
- Its text is shaped like a lesson: about 80 characters, first half drills of the weak keys, second half words with at least one weak key, from all learned characters.

## Rationale
Weighting recent practice shows progress quickly and lets fixed weaknesses drop out; keeping adaptive practice out of stars keeps the course the measure of skill (0019).

## Alternatives
- Last 10 exercises per key: more stored data.
- Start from the result page or both places: owner chose the tile.
- No credit at all: practice would not count for amount badges.
- Words only: weak keys get less direct drill.
