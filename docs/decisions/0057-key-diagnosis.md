# 0057 – Key diagnosis: page „Meine Tasten“ and practice of key sequences

- **Status:** accepted
- **Date:** 2026-12-22
- **Note:** the page is called „Statistik“ since 0059; M15b details in 0059.

## Context
The tile „Schwachstellen üben“ (0026) names weak keys but not why they are weak. The owner wants to see faulty keys, key sequences and the finger movements behind them. This is a diagnosis, not the dropped statistics history (speed and errors over time). Mockups approved: `plans/M15-mockups/`.

## Decision
- Two milestones: M15a records the data and shows the page „Meine Tasten“; M15b lets „Schwachstellen üben“ also drill weak key sequences and movements.
- New data, with the same decay as 0026 (×0.9 per run): per key the time to type it and the keys pressed instead; per key sequence of two characters (bigram) hits, errors and time; capitals as one group.
- Time of a character = time from the previous correct keystroke to its correct keystroke. Gaps over 2 s and characters with an error are not timed.
- Only runs on the typing screen count for the new data (course, adaptive practice, Wissenstexte); games do not, their rhythm is set by the game. Errors per key keep coming from all runs as before.
- Derived: errors and tempo per finger; movements (Grundreihe, obere Reihe, untere Reihe, same finger twice, change of hand, capitals) rated „super“, „geht so“ or „üben“ relative to one's own average.
- Page „Meine Tasten“: button beside „Abzeichen“; one or two sentences on the biggest weakness; keyboard as heat map with a switch „Fehler“ / „Tempo“; hands with coloured fingers; top 5 hard key sequences; movements. Colours instead of numbers; exact values when a key is clicked.
- New values start at zero; a value shows once it has 20 weighted hits (as 0026). Old save files still import.

## Rationale
Bigrams and timing show movement problems that per-key error rates hide. Excluding games and long pauses keeps the timing about the fingers. Relative ratings fit children of every speed.

## Alternatives
- Everything in one milestone: too large for one session (0030).
- Mixed score of errors and tempo: hides which of the two is the problem.
- Timing from games too: game rhythm distorts it.
- Absolute speed thresholds: unfair to beginners.
