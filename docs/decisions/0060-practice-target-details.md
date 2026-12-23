# 0060 – Practice targets: implementation details

- **Status:** assumption
- **Date:** 2026-12-23

## Context
Plan M15b left the exact ranking and drill shapes open; checking with simulated typing showed that a weak key made all its pairs look weak.

## Decision
- Score of a key: its error rate ÷ the average error rate of all keys. Score of a pair or movement: value ÷ average, by errors or tempo, whichever is worse; only „üben“ counts.
- A pair is compared with the worse of the pair average and its second key, so `ne`, `te` … do not crowd out a weak `e`. Pairs need 10 weighted hits as targets (display: 5, 0058).
- Overlaps: a key inside a better-ranked pair, or a pair containing a better-ranked key, is left out.
- Movement drills use pairs starting on the home row (`fvf`, `fjf`); Großbuchstaben is practised by words with a capital only.
- Only keys as targets → exactly the 0026 exercise.

## Rationale
Smallest rules that give sensible targets on realistic data and keep the text generator close to 0026.

## Alternatives
- Pairs against the average only: one weak key produced three pair targets.
- Pairs from 5 hits: too noisy for choosing exercises.
