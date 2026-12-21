# 0009 – Fixed lesson course, generated texts, unlock at 90 %

- **Status:** accepted
- **Date:** 2026-12-20
- **Note:** adaptive practice is M7 (0029); course structure refined in 0028.

## Context
Children need a guided path; texts must use only learned keys.

## Decision
Fixed lesson order (home row, then new keys step by step). Texts are generated: random letter sequences plus words from a built-in list of about 2000 frequent, child-friendly German words, filtered to learned keys. The next lesson unlocks at 90 % accuracy. Adaptive practice of error-prone keys comes later (M5).

## Rationale
Generated texts need no per-lesson maintenance; the threshold prevents skipping basics.

## Alternatives
- Hand-written texts per lesson: maintenance effort.
- All lessons free: basics get skipped.
- Adaptive only: no clear path for beginners.
