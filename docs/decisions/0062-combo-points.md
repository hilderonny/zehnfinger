# 0062 – Combo points reward finishing a run

- **Status:** accepted
- **Date:** 2026-12-23

## Context
The owner noticed that after the first error nothing is left to win in a run, so reloading the page feels cheaper than finishing it. Stars, mastery and 🏅 need few or no errors.

## Decision
- Every typing-screen run (course, „Schwachstellen üben“, Wissenstexte) earns points: 10 per correct character × multiplier. The multiplier has the levels ×1, ×2, ×4, ×8; 10 correct characters in a row raise it one level, an error lowers it one level.
- Points are saved only when the run is finished (reloading throws them away) and add up to a points total shown in the header. Each course exercise keeps its points record. Games keep their own scores and add nothing.
- After an error the typing screen shows the stars still reachable and, once per run, a nudge to finish.
- Badges „Durchgezogen“ for 10/50/100 finished runs with at least one error; the result page praises the longest run of correct characters (from 20).
- Stars, unlocking and mastery stay unchanged; points are a second score. What the total buys is decided in M18.

## Rationale
A multiplier that drops only one level keeps an error from erasing the run's value, so finishing always pays (owner's Beat Saber example). Counting finished runs with errors rewards finishing, not the number of attempts (spec). A run of correct characters inside one exercise is not a daily streak, which the spec rules out.

## Alternatives
- Error resets the multiplier to ×1: too harsh, the point of the feature is to keep going.
- 1 point per character: smaller numbers, less appealing to children.
- Points only for course exercises: adaptive practice and Wissenstexte would lose the motivation.
- Live streak counter without points: nothing to collect across runs.
