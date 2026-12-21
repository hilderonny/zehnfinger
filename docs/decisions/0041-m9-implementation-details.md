# 0041 – M9 implementation details

- **Status:** assumption
- **Date:** 2026-12-21

## Context
The M9 plan left small details of the game „Meteoritenschauer“ open.

## Decision
- Key statistics are updated once per round: the destroyed words joined by spaces, with shifted error positions (`destroyedText`). One `recordKeyStats` call per word would decay the statistics once per word.
- A new meteor keeps 120 apart from meteors spawned in the last 2 s or still in the top 30 % of the fall; in slow waves the spawn gap is longer than 2 s, so their word pills would overlap otherwise.
- Fill-up groups (fewer than 20 words) are 3-letter groups without a doubled neighbour, picked with a fixed stride so first letters vary; `gameWords` takes no random source.
- Wave 1 starts without the „Welle“ banner and pause; later waves show it for the 2 s pause.
- Meteors drift 120 to the left while falling, so the slanted tail of the mockup points back along the path.
- A round with 0 points still stores record 0; the tile then shows „Rekord 0“. „Neuer Rekord!“ needs more points than before (first round: without „vorher“).
- Opening the settings dialog, leaving the tab or blurring the window pauses; leaving the game screen ends the round without saving.
- In pause the buttons „Weiter“ and „← Sternenkarte“ sit below the keyboard like the round-end buttons. Keys with longer names than one character other than Shift are ignored during play.
- The break box at round end is a copy of the result screen's box (same text, one source).

## Rationale
Smallest choices that match the approved mockups and plan M9.

## Alternatives
- Per-word key statistics: matches the plan's wording but would wipe older statistics after a long round.
