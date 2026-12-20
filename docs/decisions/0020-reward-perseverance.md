# 0020 – Reward perseverance by result, not by attempts

- **Status:** accepted
- **Date:** 2026-12-20

## Context
The owner wants rewards for repeating a lesson with errors until it is error-free, within the principles of 0019.

## Decision
In M4:
- Badges „Drangeblieben“, „Nicht aufgegeben“, „Eiserner Wille“ for 1, 5, 10 lessons that became error-free after attempts with errors (`perfectAtAttempt > 1`).
- Lesson tiles mark error-free lessons as „Gemeistert“, with e.g. „Im 4. Versuch fehlerfrei“ when it took several attempts.
- The result page praises improvement over the previous attempt („3 Fehler weniger als beim letzten Mal!“) and celebrates a pass after an earlier fail („Geschafft – du bist drangeblieben!“, no badge).
- Never reward or display attempt counts as a goal (no „50 Versuche“, no „noch 1 Versuch bis …“).

From M2 on, progress stores per lesson `perfectAtAttempt` (number or null), `lastErrorCount` and `everFailed`, so M4 can award retroactively.

## Rationale
Rewarding the outcome of practice encourages trying again without encouraging endless repetition.

## Alternatives
- Badges for attempt counts: rewards grinding, conflicts with 0019.
- Separate comeback badge: too many badges for similar achievements.
