# 0043 – Keystroke total on the badge showcase

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The owner wants the badge showcase to show the total number of keystrokes, so children can tell how many are missing for the keystroke badges.

## Decision
One line below the heading „Abzeichen“: „Bisher getippt: 1.234 Anschläge“ (`keystrokeTotalText`, German thousands separators via `formatCount`). The badge cards stay unchanged.

## Rationale
Smallest change that answers the request; the targets (1.000, 10.000, 50.000) are already on the cards.

## Alternatives
- „Noch X Anschläge“ on each unearned keystroke badge: more text per card, not asked for.
